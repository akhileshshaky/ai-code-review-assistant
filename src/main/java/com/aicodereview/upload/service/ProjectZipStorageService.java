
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

        String originalName = archive.getOriginalFilename();

        if (originalName == null
                || !originalName.toLowerCase(Locale.ROOT)
                .endsWith(".zip")) {

            throw new IllegalArgumentException(
                    "Only .zip project archives are supported."
            );
        }

        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Authenticated user not found."
                ));

        String safeFilename = Path.of(originalName)
                .getFileName()
                .toString();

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

                    if (entry.isDirectory()) {
                        zip.closeEntry();
                        continue;
                    }

                    String entryName = entry.getName()
                            .replace('\\', '/');

                    Path relative;

                    try {
                        relative = Path.of(entryName).normalize();
                    } catch (InvalidPathException exception) {
                        throw new IllegalArgumentException(
                                "ZIP contains an invalid file path.",
                                exception
                        );
                    }

                    if (relative.isAbsolute()
                            || relative.startsWith("..")
                            || entryName.startsWith("/")
                            || entryName.matches("^[A-Za-z]:.*")) {

                        throw new IllegalArgumentException(
                                "ZIP contains an unsafe file path."
                        );
                    }

                    String normalizedName = relative.toString()
                            .replace('\\', '/');

                    if (normalizedName.isBlank()
                            || !processedPaths.add(normalizedName)) {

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
                            relative.getFileName() != null
                                    && relative.getFileName()
                                    .toString()
                                    .toLowerCase(Locale.ROOT)
                                    .endsWith(".java")
                                    && !isIgnoredPath(relative);

                    Path javaOutput = null;

                    if (javaSource) {
                        javaOutput = output;
                        Files.createDirectories(
                                javaOutput.getParent()
                        );
                    }

                    long entryBytes = 0;

                    OutputStream fileOutput = javaSource
                            ? Files.newOutputStream(javaOutput)
                            : OutputStream.nullOutputStream();

                    try (fileOutput) {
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

                            fileOutput.write(buffer, 0, read);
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

            String projectName = safeFilename.replaceFirst(
                    "(?i)\\.zip$",
                    ""
            );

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
