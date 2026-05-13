package com.alas.backend.service.gemini;

import com.alas.backend.common.enums.DocumentType;
import com.alas.backend.dto.response.aiResponse.AiAnswerResponse;
import com.alas.backend.dto.response.aiAnswerCitationResponse.AiAnswerCitationResponse;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Component
@RequiredArgsConstructor
public class ResponseParser {

    private final ObjectMapper objectMapper;

    public AiAnswerResponse parse(String geminiResponse) {
        try {
            String cleanedResponse = cleanResponse(geminiResponse);
            String jsonStr = extractJson(cleanedResponse);

            if (!jsonStr.isEmpty()) {
                try {
                    JsonNode root = objectMapper.readTree(jsonStr);
                    return parseJsonResponse(root);
                } catch (Exception e) {
                    // Fallback to text parsing
                }
            }

            return parseTextResponse(cleanedResponse);
        } catch (Exception e) {
            return buildFallbackResponse(geminiResponse);
        }
    }

    private AiAnswerResponse parseJsonResponse(JsonNode root) {
        return AiAnswerResponse.builder()
                .analysis(parseAnalysis(root))
                .similarCases(List.of())
                .actionSteps(parseActionSteps(root))
                .warningNote(parseWarnings(root))
                .citations(parseCitations(root))
                .confidenceLevel(calculateConfidence(root))
                .build();
    }

    private AiAnswerResponse parseTextResponse(String text) {
        return AiAnswerResponse.builder()
                .analysis(extractFullAnalysis(text))
                .similarCases(List.of())
                .actionSteps(extractActionSteps(text))
                .warningNote(extractWarningNote(text))
                .citations(extractCitations(text))
                .confidenceLevel(calculateTextConfidence(text))
                .build();
    }

    private String parseAnalysis(JsonNode root) {
        if (!root.has("analysis")) {
            return "";
        }

        JsonNode analysis = root.get("analysis");
        StringBuilder sb = new StringBuilder();

        if (analysis.has("summary")) {
            sb.append("TÓM TẮT:\n").append(analysis.get("summary").asText()).append("\n\n");
        }

        if (analysis.has("legalBasis")) {
            sb.append("CĂN CỨ PHÁP LÝ:\n").append(analysis.get("legalBasis").asText()).append("\n\n");
        }

        if (analysis.has("detailedAnalysis")) {
            sb.append("PHÂN TÍCH CHI TIẾT:\n").append(analysis.get("detailedAnalysis").asText()).append("\n\n");
        }

        if (analysis.has("conclusion")) {
            sb.append("KẾT LUẬN:\n").append(analysis.get("conclusion").asText());
        }

        return sb.toString();
    }

    private List<String> parseActionSteps(JsonNode root) {
        List<String> steps = new ArrayList<>();

        if (!root.has("actionSteps") || !root.get("actionSteps").isArray()) {
            return steps;
        }

        for (JsonNode stepNode : root.get("actionSteps")) {
            StringBuilder stepText = new StringBuilder();

            if (stepNode.has("step")) {
                stepText.append(stepNode.get("step").asText()).append(": ");
            }

            if (stepNode.has("description")) {
                stepText.append(stepNode.get("description").asText());
            }

            if (stepNode.has("documents") && stepNode.get("documents").isArray()) {
                stepText.append("\n   Giấy tờ cần: ");
                List<String> docs = new ArrayList<>();
                for (JsonNode doc : stepNode.get("documents")) {
                    docs.add(doc.asText());
                }
                stepText.append(String.join(", ", docs));
            }

            if (stepNode.has("authority")) {
                stepText.append("\n   Cơ quan: ").append(stepNode.get("authority").asText());
            }

            if (stepNode.has("deadline")) {
                stepText.append("\n   Thời hạn: ").append(stepNode.get("deadline").asText());
            }

            steps.add(stepText.toString());
        }

        return steps;
    }

    private String parseWarnings(JsonNode root) {
        if (!root.has("warnings") || !root.get("warnings").isArray()) {
            if (root.has("warningNote")) {
                return root.get("warningNote").asText();
            }
            return "";
        }

        StringBuilder content = new StringBuilder();

        for (JsonNode warning : root.get("warnings")) {
            if (warning.has("issue")) {
                content.append("• ").append(warning.get("issue").asText()).append("\n");
            }

            if (warning.has("risk")) {
                content.append("  Rủi ro: ").append(warning.get("risk").asText()).append("\n");
            }

            if (warning.has("recommendation")) {
                content.append("  Khuyến nghị: ").append(warning.get("recommendation").asText()).append("\n");
            }

            if (warning.has("legalConsequence")) {
                content.append("  Hậu quả pháp lý: ").append(warning.get("legalConsequence").asText()).append("\n");
            }

            if (warning.has("deadline")) {
                content.append("  Thời hạn: ").append(warning.get("deadline").asText()).append("\n");
            }

            if (warning.has("authority")) {
                content.append("  Cơ quan xử lý: ").append(warning.get("authority").asText()).append("\n");
            }

            content.append("\n");
        }

        return content.toString();
    }

    private List<AiAnswerCitationResponse> parseCitations(JsonNode root) {
        List<AiAnswerCitationResponse> citations = new ArrayList<>();

        if (!root.has("citations") || !root.get("citations").isArray()) {
            return citations;
        }

        for (JsonNode node : root.get("citations")) {
            if (!node.has("articleNumber") || node.get("articleNumber").isNull()) continue;

            AiAnswerCitationResponse.AiAnswerCitationResponseBuilder builder =
                    AiAnswerCitationResponse.builder();

            builder.legalArticleNumber(node.get("articleNumber").asInt());

            if (node.has("clauseNumber") && !node.get("clauseNumber").isNull()) {
                builder.legalClauseNumber(node.get("clauseNumber").asText());
            }

            if (node.has("documentCode") && !node.get("documentCode").isNull()) {
                builder.documentCode(node.get("documentCode").asText());
            }

            if (node.has("documentCode") && !node.get("documentCode").isNull()) {
                String docCode = node.get("documentCode").asText();
                builder.documentCode(docCode);
            }

            if (node.has("documentTitle") && !node.get("documentTitle").isNull()) {
                builder.documentTitle(node.get("documentTitle").asText());
            }

            if (node.has("documentType") && !node.get("documentType").isNull()) {
                String docType = node.get("documentType").asText();
                try {
                    builder.documentType(DocumentType.valueOf(docType));
                } catch (IllegalArgumentException e) {
                }
            }

            citations.add(builder.build());
        }

        return citations;
    }

    private BigDecimal calculateConfidence(JsonNode root) {
        int citationCount = root.has("citations") ? root.get("citations").size() : 0;

        if (citationCount >= 5) return new BigDecimal("0.95");
        if (citationCount >= 3) return new BigDecimal("0.85");
        if (citationCount >= 1) return new BigDecimal("0.70");
        return new BigDecimal("0.50");
    }

    private String extractFullAnalysis(String text) {
        StringBuilder analysis = new StringBuilder();

        String summary = extractSection(text, "TÓM TẮT:|SUMMARY:");
        if (!summary.isEmpty()) {
            analysis.append("TÓM TẮT:\n").append(summary).append("\n\n");
        }

        String legalBasis = extractSection(text, "CĂN CỨ PHÁP LÝ:|LEGAL BASIS:");
        if (!legalBasis.isEmpty()) {
            analysis.append("CĂN CỨ PHÁP LÝ:\n").append(legalBasis).append("\n\n");
        }

        String detailedAnalysis = extractSection(text, "PHÂN TÍCH CHI TIẾT:|DETAILED ANALYSIS:");
        if (!detailedAnalysis.isEmpty()) {
            analysis.append("PHÂN TÍCH CHI TIẾT:\n").append(detailedAnalysis).append("\n\n");
        }

        String conclusion = extractSection(text, "KẾT LUẬN:|CONCLUSION:");
        if (!conclusion.isEmpty()) {
            analysis.append("KẾT LUẬN:\n").append(conclusion);
        }

        if (analysis.length() == 0) {
            return text;
        }

        return analysis.toString();
    }

    private List<String> extractActionSteps(String text) {
        List<String> steps = new ArrayList<>();

        String actionSection = extractSection(text, "CÁC BƯỚC THỰC HIỆN:|HƯỚNG DẪN THỰC HIỆN:|ACTION STEPS:");

        if (actionSection.isEmpty()) {
            Pattern stepPattern = Pattern.compile("(?i)Bước\\s+(\\d+)[:.]\\s*(.*?)(?=Bước\\s+\\d+:|$)", Pattern.DOTALL);
            Matcher stepMatcher = stepPattern.matcher(text);

            while (stepMatcher.find()) {
                String stepContent = stepMatcher.group(2).trim();
                if (!stepContent.isEmpty()) {
                    steps.add("Bước " + stepMatcher.group(1) + ": " + stepContent);
                }
            }
        } else {
            Pattern stepPattern = Pattern.compile("(?:Bước|Step)\\s*(\\d+)[:.]?\\s*(.*?)(?=(?:Bước|Step)\\s*\\d+|$)", Pattern.DOTALL);
            Matcher stepMatcher = stepPattern.matcher(actionSection);

            while (stepMatcher.find()) {
                String stepContent = stepMatcher.group(2).trim();
                if (!stepContent.isEmpty()) {
                    steps.add("Bước " + stepMatcher.group(1) + ": " + stepContent);
                }
            }
        }

        return steps;
    }

    private String extractWarningNote(String text) {
        return extractSection(text, "LƯU Ý:|CẢNH BÁO:|LƯU Ý QUAN TRỌNG:|WARNING:|IMPORTANT NOTE:");
    }

    private List<AiAnswerCitationResponse> extractCitations(String text) {
        List<AiAnswerCitationResponse> citations = new ArrayList<>();

        Pattern pattern = Pattern.compile(
                "(?i)Điều\\s+(\\d+)(?:\\s*,?\\s*Khoản\\s+(\\d+))?[^\\.\\n]*",
                Pattern.MULTILINE
        );

        Matcher matcher = pattern.matcher(text);

        while (matcher.find()) {
            Integer articleNumber = Integer.parseInt(matcher.group(1));
            String clauseNumber = null;
            if (matcher.group(2) != null) {
                clauseNumber = matcher.group(2);
            }

            String quote = matcher.group().trim();

            citations.add(AiAnswerCitationResponse.builder()
                    .legalArticleNumber(articleNumber)
                    .legalClauseNumber(clauseNumber)
                    .quote(quote)
                    .build());
        }

        return citations;
    }

    private BigDecimal calculateTextConfidence(String text) {
        int citationCount = 0;
        Pattern citationPattern = Pattern.compile("Điều\\s+\\d+", Pattern.CASE_INSENSITIVE);
        Matcher matcher = citationPattern.matcher(text);
        while (matcher.find()) {
            citationCount++;
        }

        if (citationCount >= 5) return new BigDecimal("0.95");
        if (citationCount >= 3) return new BigDecimal("0.85");
        if (citationCount >= 1) return new BigDecimal("0.70");
        return new BigDecimal("0.50");
    }

    private String extractSection(String text, String pattern) {
        Pattern regex = Pattern.compile("(?i)(" + pattern + ")\\s*(.*?)(?=\\n\\s*[A-ZÀ-Ỹ\\s]+:|$)", Pattern.DOTALL);
        Matcher matcher = regex.matcher(text);
        if (matcher.find()) {
            return matcher.group(2).trim();
        }
        return "";
    }

    private String cleanResponse(String response) {
        return response.replaceAll("```json\\s*", "")
                .replaceAll("```\\s*", "")
                .trim();
    }

    private String extractJson(String response) {
        int start = response.indexOf('{');
        int end = response.lastIndexOf('}') + 1;

        if (start >= 0 && end > start) {
            return response.substring(start, end);
        }

        return "";
    }

    private AiAnswerResponse buildFallbackResponse(String rawResponse) {
        String cleanedResponse = cleanResponse(rawResponse);

        List<String> actionSteps = new ArrayList<>();
        actionSteps.add("Tham khảo ý kiến luật sư để được tư vấn cụ thể");
        actionSteps.add("Liên hệ cơ quan chức năng có thẩm quyền để được hướng dẫn");

        return AiAnswerResponse.builder()
                .analysis(cleanedResponse)
                .actionSteps(actionSteps)
                .warningNote("Đây là phản hồi từ AI, cần được kiểm chứng bởi chuyên gia pháp lý")
                .confidenceLevel(new BigDecimal("0.30"))
                .citations(new ArrayList<>())
                .build();
    }
}