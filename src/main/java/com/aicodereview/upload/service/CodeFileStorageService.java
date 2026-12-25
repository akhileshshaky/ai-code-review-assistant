
package com.aicodereview.upload.service;

import com.aicodereview.upload.dto.FileUploadResponse;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

@Service
public class CodeFileStorageService {

    private static final long MAX_FILE_SIZE = 5 * 1024 * 1024;

    private static final Set<String> ALLOWED_EXTENSIONS = Set.of(
            "java", "py", "js", "ts", "jsx", "tsx",
            "cpp", "c", "h", "html", "css", "sql"
    );

    private final Path uploadDirectory;

    public CodeFileStorageService(
            @Value("${app.upload.dir}") String uploadDir) {

        this.uploadDirectory = Path.of(uploadDir)
                .toAbsolutePath()
                .normalize();
    }

    public FileUploadResponse storeFile(MultipartFile file) {

        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Please select a file.");
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new IllegalArgumentException(
                    "File size must not exceed 25 MB."
            );
        }

        String originalFilename = file.getOriginalFilename();

        if (originalFilename == null || originalFilename.isBlank()) {
            throw new IllegalArgumentException("Invalid filename.");
        }

        Path fileNamePath = Path.of(originalFilename).getFileName();

        if (fileNamePath == null) {
            throw new IllegalArgumentException("Invalid filename.");
        }

        String filename = fileNamePath.toString();

        int lastDot = filename.lastIndexOf('.');

        if (lastDot <= 0 || lastDot == filename.length() - 1) {
            throw new IllegalArgumentException(
                    "File must have a valid extension."
            );
        }

        String extension = filename.substring(lastDot + 1)
                .toLowerCase(Locale.ROOT);

        if (!ALLOWED_EXTENSIONS.contains(extension)) {
            throw new IllegalArgumentException(
                    "Unsupported file type: " + extension
            );
        }

        String storedFilename = UUID.randomUUID()
                + "." + extension;

        Path destination = uploadDirectory
                .resolve(storedFilename)
                .normalize();

        if (!destination.startsWith(uploadDirectory)) {
            throw new IllegalArgumentException("Invalid file path.");
        }

        try {
            Files.createDirectories(uploadDirectory);

            try (InputStream inputStream = file.getInputStream()) {
                Files.copy(inputStream, destination);
            }

        } catch (IOException exception) {
            throw new IllegalStateException(
                    "Could not store the uploaded file.",
                    exception
            );
        }

        return new FileUploadResponse(
                filename,
                storedFilename,
                file.getSize(),
                "File uploaded successfully."
        );
    }
}
