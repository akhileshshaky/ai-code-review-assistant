
package com.aicodereview.service;

import com.aicodereview.entity.Project;
import com.aicodereview.entity.User;
import com.aicodereview.repository.ProjectRepository;
import com.aicodereview.repository.UserRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.LinkOption;
import java.nio.file.Path;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.stream.Stream;

@Service
public class ProjectSourceCodeService {

    private static final long MAX_JAVA_FILE_SIZE =
            5L * 1024 * 1024;

    private static final long MAX_TOTAL_SOURCE_SIZE =
            100L * 1024 * 1024;

    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;
    private final Path projectDirectory;

    public ProjectSourceCodeService(
            ProjectRepository projectRepository,
            UserRepository userRepository,
            @Value("${app.upload.project-dir:uploads/projects}")
            String projectDir
    ) {
        this.projectRepository = projectRepository;
        this.userRepository = userRepository;

        this.projectDirectory = Path.of(projectDir)
                .toAbsolutePath()
                .normalize();
    }

    @Transactional(readOnly = true)
    public List<ProjectSourceFile> getProjectSourceFiles(
            String projectId,
            String userEmail
    ) {
        if (projectId == null || projectId.isBlank()) {
            throw new IllegalArgumentException(
                    "Project ID is required."
            );
        }

        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Authenticated user not found."
                ));

        Project project = projectRepository
                .findByProjectIdAndUser_Id(
                        projectId,
                        user.getId()
                )
                .orElseThrow(() -> new IllegalArgumentException(
                        "Project not found."
                ));

        Path expectedDirectory = projectDirectory
                .resolve(project.getProjectId())
                .normalize();

        Path storageDirectory = Path.of(
                project.getStoragePath()
        ).toAbsolutePath().normalize();

        if (!storageDirectory.equals(expectedDirectory)
                || !storageDirectory.startsWith(projectDirectory)) {
            throw new IllegalStateException(
                    "Invalid project storage location."
            );
        }

        if (Files.isSymbolicLink(storageDirectory)
                || !Files.isDirectory(
                storageDirectory,
                LinkOption.NOFOLLOW_LINKS
        )) {
            throw new IllegalStateException(
                    "Project source directory is unavailable."
            );
        }

        try (Stream<Path> paths = Files.walk(storageDirectory)) {

            List<Path> javaFiles = paths
                    .filter(path -> Files.isRegularFile(
                            path,
                            LinkOption.NOFOLLOW_LINKS
                    ))
                    .filter(path -> !Files.isSymbolicLink(path))
                    .filter(path -> !isIgnoredPath(
                            storageDirectory.relativize(path)
                    ))
                    .filter(path -> path.getFileName()
                            .toString()
                            .toLowerCase(Locale.ROOT)
                            .endsWith(".java"))
                    .sorted(Comparator.naturalOrder())
                    .toList();

            if (javaFiles.isEmpty()) {
                throw new IllegalStateException(
                        "No Java source files found in this project."
                );
            }

            if (javaFiles.size() != project.getJavaFileCount()) {
                throw new IllegalStateException(
                        "Project source file count does not match "
                                + "the stored project metadata."
                );
            }

            long totalBytes = 0;

            for (Path file : javaFiles) {

                long fileSize = Files.size(file);

                if (fileSize > MAX_JAVA_FILE_SIZE) {
                    throw new IllegalStateException(
                            "A Java source file exceeds the "
                                    + "allowed 5 MB limit."
                    );
                }

                totalBytes += fileSize;

                if (totalBytes > MAX_TOTAL_SOURCE_SIZE) {
                    throw new IllegalStateException(
                            "Total Java source size exceeds "
                                    + "the allowed 100 MB limit."
                    );
                }
            }

            return javaFiles.stream()
                    .map(file -> readSourceFile(
                            storageDirectory,
                            file
                    ))
                    .toList();

        } catch (IOException exception) {
            throw new IllegalStateException(
                    "Could not read project source files.",
                    exception
            );
        }
    }

    private boolean isIgnoredPath(Path relativePath) {

        for (Path part : relativePath) {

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

    private ProjectSourceFile readSourceFile(
            Path root,
            Path file
    ) {
        try {
            String relativePath = root.relativize(file)
                    .toString()
                    .replace('\\', '/');

            String content = Files.readString(
                    file,
                    StandardCharsets.UTF_8
            );

            return new ProjectSourceFile(
                    relativePath,
                    content
            );

        } catch (IOException exception) {
            throw new IllegalStateException(
                    "Could not read source file: "
                            + file.getFileName(),
                    exception
            );
        }
    }

    public record ProjectSourceFile(
            String filePath,
            String content
    ) {
    }
}
