
package com.aicodereview.upload.service;

import com.aicodereview.upload.dto.FileUploadResponse;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.AtomicMoveNotSupportedException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

@Service
public class CodeFileStorageService {

    private static final long MAX_FILE_SIZE =
            5L * 1024 * 1024;

    private static final int MAX_FILENAME_LENGTH = 255;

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
            throw new IllegalArgumentException(
                    "Please select a file."
            );
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new IllegalArgumentException(
                    "File size must not exceed 5 MB."
            );
        }

        String originalFilename = file.getOriginalFilename();

        if (originalFilename == null
                || originalFilename.isBlank()) {
            throw new IllegalArgumentException(
                    "Invalid filename."
            );
        }

        String normalizedFilename = originalFilename
                .replace('\\', '/');

        String filename = normalizedFilename.substring(
                normalizedFilename.lastIndexOf('/') + 1
        );

        if (filename.isBlank()
                || filename.equals(".")
                || filename.equals("..")
                || filename.chars().anyMatch(
                Character::isISOControl
        )) {

            throw new IllegalArgumentException(
                    "Invalid filename."
            );
        }

        if (filename.length() > MAX_FILENAME_LENGTH) {
            throw new IllegalArgumentException(
                    "Filename must not exceed 255 characters."
            );
        }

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
            throw new IllegalArgumentException(
                    "Invalid file path."
            );
        }

        Path temporaryFile = null;

        try {
            Files.createDirectories(uploadDirectory);

            temporaryFile = Files.createTempFile(
                    uploadDirectory,
                    ".upload-",
                    ".tmp"
            );

            try (InputStream inputStream = file.getInputStream()) {
                Files.copy(
                        inputStream,
                        temporaryFile,
                        StandardCopyOption.REPLACE_EXISTING
                );
            }

            long storedSize = Files.size(temporaryFile);

            if (storedSize == 0) {
                throw new IllegalArgumentException(
                        "Uploaded file is empty."
                );
            }

            if (storedSize > MAX_FILE_SIZE) {
                throw new IllegalArgumentException(
                        "File size must not exceed 5 MB."
                );
            }

            // Source-code uploads must not contain binary NUL bytes.
            try (InputStream inputStream =
                         Files.newInputStream(temporaryFile)) {

                byte[] buffer = new byte[8192];
                int read;

                while ((read = inputStream.read(buffer)) != -1) {
                    for (int index = 0; index < read; index++) {
                        if (buffer[index] == 0) {
                            throw new IllegalArgumentException(
                                    "Binary files are not supported."
                            );
                        }
                    }
                }
            }

            try {
                Files.move(
                        temporaryFile,
                        destination,
                        StandardCopyOption.ATOMIC_MOVE
                );
            } catch (AtomicMoveNotSupportedException exception) {
                Files.move(temporaryFile, destination);
            }

            return new FileUploadResponse(
                    filename,
                    storedFilename,
                    storedSize,
                    "File uploaded successfully."
            );

        } catch (IllegalArgumentException exception) {
            throw exception;

        } catch (IOException exception) {
            throw new IllegalStateException(
                    "Could not store the uploaded file.",
                    exception
            );

        } finally {
            if (temporaryFile != null) {
                try {
                    Files.deleteIfExists(temporaryFile);
                } catch (IOException ignored) {
                    // Best-effort temporary file cleanup.
                }
            }
        }
    }
}
