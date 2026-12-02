package edu.yavirac.plpgsqlacademy.content;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.core.io.ClassPathResource;

import java.nio.charset.StandardCharsets;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import static org.assertj.core.api.Assertions.assertThat;

class SeedCurriculumJsonValidationTest {

    @Test
    void allSeedJsonBlocksAreValidJson() throws Exception {
        String sql = new ClassPathResource("db/migration/V2__seed_mvp_curriculum.sql")
                .getContentAsString(StandardCharsets.UTF_8);

        Pattern p = Pattern.compile("\\$json\\$(.*?)\\$json\\$", Pattern.DOTALL);
        Matcher m = p.matcher(sql);
        ObjectMapper mapper = new ObjectMapper();
        int count = 0;

        while (m.find()) {
            count++;
            String json = m.group(1).trim();
            JsonNode node = mapper.readTree(json);
            assertThat(node.isObject()).isTrue();
        }
        // 3 módulos x 3 lecciones x 5 etapas = 45 bloques JSON
        assertThat(count).isEqualTo(45);
    }
}
