
package com.aicodereview.upload.controller;

import com.aicodereview.upload.dto.FileUploadResponse;
import com.aicodereview.upload.dto.ProjectUploadResponse;
import com.aicodereview.upload.service.CodeFileStorageService;
import com.aicodereview.upload.service.ProjectZipStorageService;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/files")
public class FileUploadController {

    private final CodeFileStorageService storageService;
    private final ProjectZipStorageService projectZipStorageService;

    public FileUploadController(
            CodeFileStorageService storageService,
            ProjectZipStorageService projectZipStorageService) {

        this.storageService = storageService;
        this.projectZipStorageService = projectZipStorageService;
    }

    @PostMapping(
            value = "/upload",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<FileUploadResponse> uploadFile(
            @RequestParam("file") MultipartFile file) {

        FileUploadResponse response =
                storageService.storeFile(file);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    @PostMapping(
            value = "/upload-project",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<ProjectUploadResponse> uploadProject(
            @RequestParam("file") MultipartFile file,
            Authentication authentication) {

        ProjectUploadResponse response =
                projectZipStorageService.storeProject(
                        file,
                        authentication.getName()
                );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }
}
