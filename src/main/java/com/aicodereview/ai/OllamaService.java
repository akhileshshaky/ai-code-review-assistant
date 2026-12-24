
package com.aicodereview.ai;

import com.aicodereview.ai.dto.ReviewResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import tools.jackson.databind.ObjectMapper;

import java.util.Map;

@Service
public class OllamaService {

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

    public ReviewResponse reviewCode(String code) {

        String prompt = """
                You are a senior software engineer and code reviewer.

                Analyze the source code for:
                1. Bugs and runtime errors
                2. Security vulnerabilities
                3. Performance issues
                4. Code quality and maintainability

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
                      "correctedCode": "Corrected code or null"
                    }
                  ]
                }

                Important rules:
                - Report only genuine issues.
                - Never invent vulnerabilities or bugs.
                - Do not report an issue if it does not exist.
                - Use an empty findings array if no issues exist.
                - Do not include Markdown code fences.
                - Return valid JSON only.

                Source code:
                %s
                """.formatted(code);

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
