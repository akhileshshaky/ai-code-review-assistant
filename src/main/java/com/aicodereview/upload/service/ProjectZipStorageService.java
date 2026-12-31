
package com.aicodereview.upload.service;

import com.aicodereview.entity.Project;
import com.aicodereview.entity.User;
import com.aicodereview.repository.ProjectRepository;
import com.aicodereview.repository.UserRepository;
import com.aicodereview.upload.dto.ProjectUploadResponse;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.file.Files;
import java.nio.file.InvalidPathException;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;
import java.util.zip.ZipEntry;
import java.util.zip.ZipException;
import java.util.zip.ZipInputStream;

@Service
public class ProjectZipStorageService {

    private static final long MAX_ARCHIVE_SIZE =
            25L * 1024 * 1024;

    private static final long MAX_EXTRACTED_SIZE =
            100L * 1024 * 1024;

    private static final long MAX_JAVA_FILE_SIZE =
            5L * 1024 * 1024;

    private static final int MAX_ENTRIES = 500;

    private static final int BUFFER_SIZE = 8192;

    private static final int MAX_FILENAME_LENGTH = 255;

    private final Path projectDirectory;
    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;

    public ProjectZipStorageService(
            @Value("${app.upload.project-dir:uploads/projects}")
            String projectDir,
            ProjectRepository projectRepository,
            UserRepository userRepository) {

        this.projectDirectory = Path.of(projectDir)
                .toAbsolutePath()
                .normalize();

        this.projectRepository = projectRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public ProjectUploadResponse storeProject(
            MultipartFile archive,
            String userEmail) {

        if (archive == null || archive.isEmpty()) {
            throw new IllegalArgumentException(
                    "Please select a ZIP project."
            );
        }

        if (archive.getSize() > MAX_ARCHIVE_SIZE) {
            throw new IllegalArgumentException(
                    "ZIP file must not exceed 25 MB."
            );
        }

        String safeFilename = sanitizeFilename(
                archive.getOriginalFilename()
        );

        if (!safeFilename.toLowerCase(Locale.ROOT)
                .endsWith(".zip")) {

            throw new IllegalArgumentException(
                    "Only .zip project archives are supported."
            );
        }

        String projectName = safeFilename.replaceFirst(
                "(?i)\\.zip$",
                ""
        );

        if (projectName.isBlank()) {
            throw new IllegalArgumentException(
                    "Invalid project filename."
            );
        }

        if (safeFilename.length() > MAX_FILENAME_LENGTH
                || projectName.length() > MAX_FILENAME_LENGTH) {

            throw new IllegalArgumentException(
                    "Project filename must not exceed 255 characters."
            );
        }

        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Authenticated user not found."
                ));

        String projectId = UUID.randomUUID().toString();

        Path destinationRoot = projectDirectory
                .resolve(projectId)
                .normalize();

        if (!destinationRoot.startsWith(projectDirectory)) {
            throw new IllegalArgumentException(
                    "Invalid project storage path."
            );
        }

        List<String> javaFiles = new ArrayList<>();
        Set<String> processedPaths = new HashSet<>();

        long extractedBytes = 0;
        int entryCount = 0;

        try {
            Files.createDirectories(destinationRoot);

            try (InputStream input = archive.getInputStream();
                 ZipInputStream zip = new ZipInputStream(input)) {

                ZipEntry entry;
                byte[] buffer = new byte[BUFFER_SIZE];

                while ((entry = zip.getNextEntry()) != null) {

                    entryCount++;

                    if (entryCount > MAX_ENTRIES) {
                        throw new IllegalArgumentException(
                                "ZIP archive contains more than 500 entries."
                        );
                    }

                    String entryName = entry.getName()
                            .replace('\\', '/');

                    if (entryName.isBlank()
                            || entryName.startsWith("/")
                            || entryName.matches("^[A-Za-z]:.*")) {

                        throw new IllegalArgumentException(
                                "ZIP contains an unsafe file path."
                        );
                    }

                    boolean directoryEntry = entry.isDirectory();

                    String pathName = directoryEntry
                            && entryName.endsWith("/")
                            ? entryName.substring(
                            0,
                            entryName.length() - 1
                    )
                            : entryName;

                    if (pathName.isBlank()) {
                        throw new IllegalArgumentException(
                                "ZIP contains an invalid file path."
                        );
                    }

                    Path relative;

                    try {
                        relative = Path.of(pathName).normalize();
                    } catch (InvalidPathException exception) {
                        throw new IllegalArgumentException(
                                "ZIP contains an invalid file path.",
                                exception
                        );
                    }

                    boolean containsTraversal = false;

                    for (Path part : Path.of(pathName)) {
                        if (part.toString().equals("..")) {
                            containsTraversal = true;
                            break;
                        }
                    }

                    if (relative.isAbsolute()
                            || relative.startsWith("..")
                            || containsTraversal) {

                        throw new IllegalArgumentException(
                                "ZIP contains an unsafe file path."
                        );
                    }

                    String normalizedName = relative.toString()
                            .replace('\\', '/');

                    String duplicateCheckName =
                            normalizedName.toLowerCase(Locale.ROOT);

                    if (normalizedName.isBlank()
                            || !processedPaths.add(duplicateCheckName)) {

                        throw new IllegalArgumentException(
                                "ZIP contains an invalid or duplicate file path."
                        );
                    }

                    Path output = destinationRoot
                            .resolve(relative)
                            .normalize();

                    if (!output.startsWith(destinationRoot)) {
                        throw new IllegalArgumentException(
                                "ZIP contains an unsafe file path."
                        );
                    }

                    boolean javaSource =
                            !directoryEntry
                                    && relative.getFileName() != null
                                    && relative.getFileName()
                                    .toString()
                                    .toLowerCase(Locale.ROOT)
                                    .endsWith(".java")
                                    && !isIgnoredPath(relative);

                    if (directoryEntry) {
                        if (!isIgnoredPath(relative)) {
                            Files.createDirectories(output);
                        }
                    } else if (javaSource) {
                        Files.createDirectories(output.getParent());
                    }

                    long entryBytes = 0;

                    OutputStream fileOutput =
                            javaSource && !directoryEntry
                                    ? Files.newOutputStream(output)
                                    : OutputStream.nullOutputStream();

                    try (OutputStream outputStream = fileOutput) {

                        int read;

                        while ((read = zip.read(buffer)) != -1) {

                            entryBytes += read;
                            extractedBytes += read;

                            if (javaSource
                                    && entryBytes > MAX_JAVA_FILE_SIZE) {

                                throw new IllegalArgumentException(
                                        "Each Java source file must not exceed 5 MB."
                                );
                            }

                            if (extractedBytes > MAX_EXTRACTED_SIZE) {
                                throw new IllegalArgumentException(
                                        "Extracted ZIP content must not exceed 100 MB."
                                );
                            }

                            if (javaSource) {
                                for (int index = 0;
                                     index < read;
                                     index++) {

                                    if (buffer[index] == 0) {
                                        throw new IllegalArgumentException(
                                                "Binary content is not supported in Java source files."
                                        );
                                    }
                                }
                            }

                            outputStream.write(buffer, 0, read);
                        }
                    }

                    if (javaSource) {
                        javaFiles.add(normalizedName);
                    }

                    zip.closeEntry();
                }

                if (entryCount == 0) {
                    throw new IllegalArgumentException(
                            "Invalid or corrupted ZIP archive."
                    );
                }
            }

            if (javaFiles.isEmpty()) {
                throw new IllegalArgumentException(
                        "ZIP archive does not contain any supported Java source files."
                );
            }

            Project project = new Project();

            project.setProjectId(projectId);
            project.setProjectName(projectName);
            project.setOriginalFilename(safeFilename);
            project.setJavaFileCount(javaFiles.size());
            project.setExtractedBytes(extractedBytes);
            project.setStoragePath(destinationRoot.toString());
            project.setUser(user);

            projectRepository.save(project);

            return new ProjectUploadResponse(
                    projectId,
                    safeFilename,
                    javaFiles.size(),
                    extractedBytes,
                    List.copyOf(javaFiles),
                    "Project uploaded and saved successfully."
            );

        } catch (IllegalArgumentException exception) {

            deleteDirectory(destinationRoot);
            throw exception;

        } catch (ZipException exception) {

            deleteDirectory(destinationRoot);

            throw new IllegalArgumentException(
                    "Invalid or corrupted ZIP archive.",
                    exception
            );

        } catch (IOException exception) {

            deleteDirectory(destinationRoot);

            throw new IllegalStateException(
                    "Could not process the uploaded ZIP project.",
                    exception
            );

        } catch (RuntimeException exception) {

            deleteDirectory(destinationRoot);
            throw exception;
        }
    }

    private String sanitizeFilename(String originalName) {

        if (originalName == null || originalName.isBlank()) {
            throw new IllegalArgumentException(
                    "Invalid project filename."
            );
        }

        String normalizedName = originalName.replace('\\', '/');

        String filename = normalizedName.substring(
                normalizedName.lastIndexOf('/') + 1
        );

        if (filename.isBlank()
                || filename.equals(".")
                || filename.equals("..")
                || filename.chars().anyMatch(
                Character::isISOControl
        )) {

            throw new IllegalArgumentException(
                    "Invalid project filename."
            );
        }

        return filename;
    }

    private boolean isIgnoredPath(Path relative) {

        for (Path part : relative) {

            String name = part.toString()
                    .toLowerCase(Locale.ROOT);

            if (name.equals(".git")
                    || name.equals("target")
                    || name.equals("build")
                    || name.equals("node_modules")
                    || name.equals(".idea")
                    || name.equals(".gradle")) {

                return true;
            }
        }

        return false;
    }

    private void deleteDirectory(Path directory) {

        if (!Files.exists(directory)) {
            return;
        }

        try (var paths = Files.walk(directory)) {

            paths.sorted((first, second) ->
                    second.compareTo(first)
            ).forEach(path -> {

                try {
                    Files.deleteIfExists(path);
                } catch (IOException ignored) {
                    // Best-effort cleanup.
                }
            });

        } catch (IOException ignored) {
            // Best-effort cleanup.
        }
    }
}
