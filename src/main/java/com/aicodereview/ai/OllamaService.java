
package com.aicodereview.ai;

import com.aicodereview.ai.dto.ReviewResponse;
import com.aicodereview.service.ProjectSourceCodeService;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import tools.jackson.databind.ObjectMapper;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class OllamaService {

    private static final int MAX_BATCH_CHARS = 30_000;
    private static final int MAX_CHUNK_CHARS = MAX_BATCH_CHARS / 2;

    private final RestClient restClient;
    private final String model;
    private final ObjectMapper objectMapper;

    public OllamaService(
            @Value("${ollama.base-url}") String baseUrl,
            @Value("${ollama.model}") String model,
            ObjectMapper objectMapper
    ) {
        this.restClient = RestClient.builder()
                .baseUrl(baseUrl)
                .build();

        this.model = model;
        this.objectMapper = objectMapper;
    }

    // Existing single-file/manual code review
    public ReviewResponse reviewCode(String code) {

        String prompt = """
                You are a senior software engineer and code reviewer.

                Analyze the source code for:
                1. Bugs and runtime errors
                2. Security vulnerabilities
                3. Performance issues
                4. Code quality and maintainability

                Evidence rules:
                - Report only genuine issues visible in the source.
                - Every finding must include an exact source-code excerpt
                  in the evidence field.
                - Include the actual source line number when identifiable.
                - If the line number cannot be determined, return null.
                - Do not invent file paths. Return null for filePath when
                  the file name is not provided.
                - Do not report speculative issues as confirmed findings.
                - Do not flag secure framework features as vulnerabilities
                  without evidence of incorrect usage.

                FALSE-POSITIVE PREVENTION:

                - PasswordEncoder.encode() is a valid one-way password
                  hashing operation. Do not report missing password
                  hashing when this operation is visible in the
                  actual password storage flow.

                - If a password is encoded before being persisted,
                  do not report plaintext or insecure password storage.

                - Do not assume passwords are stored in plaintext merely
                  because an entity contains a password field.

                - Verify the actual password storage flow before reporting
                  insecure password storage.

                - Do not classify password storage as insecure without
                  concrete evidence of plaintext storage or an
                  inadequate hashing implementation.

                - Do not report a security issue merely because a
                  security-related operation is implemented in another
                  class or service.

                Return ONLY valid JSON using this exact structure:

                {
                  "summary": "Short review summary",
                  "overallAssessment": "GOOD, NEEDS_IMPROVEMENT, or POOR",
                  "findings": [
                    {
                      "category": "BUG, SECURITY, PERFORMANCE, or CODE_QUALITY",
                      "severity": "CRITICAL, HIGH, MEDIUM, or LOW",
                      "title": "Issue title",
                      "description": "Detailed explanation",
                      "suggestedFix": "Recommended solution",
                      "correctedCode": "Corrected code or null",
                      "filePath": null,
                      "lineNumber": null,
                      "evidence": "Exact source-code excerpt"
                    }
                  ]
                }

                Use an empty findings array if no genuine issues exist.
                Do not include Markdown code fences.
                Return valid JSON only.

                Source code:

                %s
                """.formatted(code);

        return executeReview(prompt);
    }

    // Multi-file repository review using controlled batches
    public ReviewResponse reviewProject(
            List<ProjectSourceCodeService.ProjectSourceFile> sourceFiles
    ) {

        if (sourceFiles == null || sourceFiles.isEmpty()) {
            throw new IllegalArgumentException(
                    "Project source files are required."
            );
        }

        List<String> sourceBlocks = new ArrayList<>();

        for (ProjectSourceCodeService.ProjectSourceFile file : sourceFiles) {

            if (file == null
                    || file.filePath() == null
                    || file.content() == null) {
                continue;
            }

            String[] lines = file.content().split("\\R", -1);

            StringBuilder chunk = new StringBuilder();
            int chunkStartLine = 1;
            int currentLine = 1;

            for (String line : lines) {

                String lineWithNewline = line + "\n";

                if (chunk.length() > 0
                        && chunk.length() + lineWithNewline.length()
                        > MAX_CHUNK_CHARS) {

                    sourceBlocks.add(formatSourceBlock(
                            file.filePath(),
                            chunkStartLine,
                            currentLine - 1,
                            chunk.toString()
                    ));

                    chunk.setLength(0);
                    chunkStartLine = currentLine;
                }

                chunk.append(lineWithNewline);

                currentLine++;
            }

            if (!chunk.isEmpty()) {
                sourceBlocks.add(formatSourceBlock(
                        file.filePath(),
                        chunkStartLine,
                        currentLine - 1,
                        chunk.toString()
                ));
            }
        }

        if (sourceBlocks.isEmpty()) {
            throw new IllegalArgumentException(
                    "No readable Java source files were provided."
            );
        }

        List<String> batches = createBatches(sourceBlocks);

        List<Object> allFindings = new ArrayList<>();
        List<String> summaries = new ArrayList<>();

        String overallAssessment = "GOOD";

        for (int i = 0; i < batches.size(); i++) {

            String prompt = buildProjectPrompt(
                    batches.get(i),
                    i + 1,
                    batches.size()
            );

            ReviewResponse batchResponse = executeReview(prompt);

            if (batchResponse == null) {
                throw new IllegalStateException(
                        "AI returned an empty review for batch " + (i + 1)
                );
            }

            try {
                Map<?, ?> responseMap = objectMapper.readValue(
                        objectMapper.writeValueAsString(batchResponse),
                        Map.class
                );

                Object summary = responseMap.get("summary");

                if (summary != null
                        && !summary.toString().isBlank()) {
                    summaries.add(summary.toString());
                }

                Object assessment = responseMap.get(
                        "overallAssessment"
                );

                overallAssessment = getWorseAssessment(
                        overallAssessment,
                        assessment == null
                                ? "GOOD"
                                : assessment.toString()
                );

                Object findings = responseMap.get("findings");

                if (findings instanceof List<?> findingList) {
                    allFindings.addAll(findingList);
                }

            } catch (Exception exception) {
                throw new IllegalStateException(
                        "Failed to combine repository review batch "
                                + (i + 1),
                        exception
                );
            }
        }

        return buildCombinedResponse(
                summaries,
                overallAssessment,
                allFindings
        );
    }

    private String formatSourceBlock(
            String filePath,
            int startLine,
            int endLine,
            String content
    ) {
        return """
                ========================================
                FILE: %s
                START_LINE: %d
                END_LINE: %d
                ========================================

                %s
                """.formatted(
                filePath,
                startLine,
                endLine,
                content
        );
    }

    private List<String> createBatches(List<String> sourceBlocks) {

        List<String> batches = new ArrayList<>();
        StringBuilder currentBatch = new StringBuilder();

        for (String block : sourceBlocks) {

            if (currentBatch.length() > 0
                    && currentBatch.length() + block.length()
                    > MAX_BATCH_CHARS) {

                batches.add(currentBatch.toString());
                currentBatch.setLength(0);
            }

            currentBatch.append(block);
        }

        if (!currentBatch.isEmpty()) {
            batches.add(currentBatch.toString());
        }

        return batches;
    }

    private String buildProjectPrompt(
            String sourceContext,
            int batchNumber,
            int totalBatches
    ) {

        return """
                You are a senior Java software architect and
                repository-level code reviewer.

                This is batch %d of %d from a Java repository.

                Analyze the provided source files for:
                1. Bugs and runtime errors
                2. Security vulnerabilities
                3. Performance issues
                4. Code quality and maintainability
                5. Incorrect or missing validation
                6. Exception handling problems
                7. Design and architectural problems
                8. Cross-file integration issues visible in this batch

                STRICT EVIDENCE RULES:

                - Report only genuine issues supported by the source.
                - Every finding must include an exact source-code excerpt.
                - The evidence must actually exist in the supplied source.
                - filePath must exactly match the FILE value.
                - lineNumber must be the original source line number,
                  not the line number inside this batch.
                - Use START_LINE and END_LINE to calculate line numbers.
                - If an exact line cannot be identified, return null.
                - Never invent file paths, line numbers, or evidence.
                - Do not report an issue merely because a file is absent.
                - Do not assume files outside this batch are missing.
                - Avoid duplicate findings for the same root cause.
                - Do not report speculative vulnerabilities as confirmed.

                FALSE-POSITIVE PREVENTION:

                - PasswordEncoder.encode() is a valid one-way password
                  hashing operation. Never report missing password hashing
                  when this operation is visible in the actual password
                  storage flow.

                - If a password is encoded using PasswordEncoder.encode()
                  before being saved through a repository, do not report
                  plaintext or insecure password storage.

                - Do not assume passwords are stored in plaintext merely
                  because the database entity contains a password field.

                - Verify the complete visible password storage flow before
                  reporting insecure password storage.

                - If password encoding or secure hashing cannot be verified
                  from the supplied source, do not automatically classify
                  it as a confirmed vulnerability. Report it only when
                  concrete evidence of insecure storage exists.

                - Do not report a security issue merely because a security
                  operation is implemented in another class or service.
                  Consider the visible relationships between classes.

                - Spring Data JPA derived query methods such as
                  findByEmail are not SQL injection by themselves.

                - Optional.orElseThrow() is explicit empty-value handling.
                  Do not report a possible null dereference without
                  evidence of an actual null path.

                - Do not flag parameterized database access as SQL
                  injection without evidence of unsafe query construction.

                - Do not report missing validation when equivalent
                  validation is visible in the provided source.

                - Verify the actual code path before reporting an issue.
                
                - Spring Data JPA repository methods such as findById()
                  are parameterized operations. Never report SQL injection
                  unless unsafe query construction or execution is visible.
                
                - Explicitly rejecting an unsupported message type with
                  an exception is valid input handling. Do not report
                  missing handling when the source already rejects it.
                
                - Updating managed JPA entities inside a transaction is
                  valid persistence behavior. Do not classify this as
                  unnecessary database access merely because a bulk update
                  query could be used.
                
                - Bulk updates and pagination may be suggested as optional
                  performance improvements when appropriate, but do not
                  report them as confirmed bugs without evidence of
                  meaningful performance impact.
                
                - Clearly distinguish confirmed defects from optional
                  optimization suggestions in the finding description
                  and severity.
                
                - Do not report a security vulnerability based only on
                  hypothetical misconfiguration of a repository or framework.
                

                ANALYSIS RULES:

                - Explain why each finding is a real problem.
                - Provide practical suggested fixes.
                - Consider relationships between visible classes.
                - Do not invent missing methods or dependencies.
                - Use an empty findings array if no issues exist.
                - Do not include Markdown code fences.

                Return ONLY valid JSON:

                {
                  "summary": "Summary of this batch",
                  "overallAssessment": "GOOD, NEEDS_IMPROVEMENT, or POOR",
                  "findings": [
                    {
                      "category": "BUG, SECURITY, PERFORMANCE, or CODE_QUALITY",
                      "severity": "CRITICAL, HIGH, MEDIUM, or LOW",
                      "title": "Issue title",
                      "description": "Detailed explanation",
                      "suggestedFix": "Recommended solution",
                      "correctedCode": "Corrected code or null",
                      "filePath": "Exact source file path",
                      "lineNumber": 1,
                      "evidence": "Exact source-code excerpt"
                    }
                  ]
                }

                Source files:

                %s
                """.formatted(batchNumber, totalBatches, sourceContext);
    }

    private String getWorseAssessment(
            String current,
            String incoming
    ) {

        int currentRank = assessmentRank(current);
        int incomingRank = assessmentRank(incoming);

        return incomingRank > currentRank ? incoming : current;
    }

    private int assessmentRank(String assessment) {

        if (assessment == null) {
            return 0;
        }

        return switch (assessment.trim().toUpperCase()) {
            case "POOR" -> 2;
            case "NEEDS_IMPROVEMENT" -> 1;
            default -> 0;
        };
    }

    private ReviewResponse buildCombinedResponse(
            List<String> summaries,
            String overallAssessment,
            List<Object> findings
    ) {

        Map<String, Object> combined = new LinkedHashMap<>();

        combined.put(
                "summary",
                summaries.isEmpty()
                        ? "Repository analysis completed."
                        : String.join(" ", summaries)
        );

        combined.put("overallAssessment", overallAssessment);
        combined.put("findings", findings);

        try {
            return objectMapper.readValue(
                    objectMapper.writeValueAsString(combined),
                    ReviewResponse.class
            );

        } catch (Exception exception) {
            throw new IllegalStateException(
                    "Failed to build combined repository review.",
                    exception
            );
        }
    }

    private ReviewResponse executeReview(String prompt) {

        Map<String, Object> request = Map.of(
                "model", model,
                "prompt", prompt,
                "stream", false,
                "format", "json"
        );

        Map<?, ?> response = restClient.post()
                .uri("/api/generate")
                .contentType(MediaType.APPLICATION_JSON)
                .body(request)
                .retrieve()
                .body(Map.class);

        if (response == null || response.get("response") == null) {
            throw new IllegalStateException(
                    "Ollama returned an empty response."
            );
        }

        try {
            String jsonResponse = response.get("response").toString();

            return objectMapper.readValue(
                    jsonResponse,
                    ReviewResponse.class
            );

        } catch (Exception exception) {
            throw new IllegalStateException(
                    "Failed to parse AI review JSON response.",
                    exception
            );
        }
    }
}
