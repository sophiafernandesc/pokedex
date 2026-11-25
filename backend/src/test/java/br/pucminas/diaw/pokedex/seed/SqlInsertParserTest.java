package br.pucminas.diaw.pokedex.seed;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;

import org.junit.jupiter.api.Test;
import org.springframework.core.io.ClassPathResource;

class SqlInsertParserTest {

    @Test
    void readsEveryTableOfTheOfficialScript() throws IOException {
        String sql = new ClassPathResource("seed/Script_Pokedex.sql").getContentAsString(StandardCharsets.UTF_8);

        Map<String, List<Map<String, String>>> tables = SqlInsertParser.parse(sql);

        assertThat(tables).containsOnlyKeys("Pokemon", "Types", "Trainers", "Rel_Pokemon_Type", "Rel_Trainer_Pokemon");
        assertThat(tables.get("Pokemon")).hasSize(151);
        assertThat(tables.get("Trainers")).hasSize(12);
        assertThat(tables.get("Pokemon").get(24))
                .containsEntry("ID_Pokemon", "25")
                .containsEntry("Pokemon", "Pikachu")
                .containsEntry("Speed", "90");
    }

    @Test
    void unescapesDoubledQuotesAndKeepsSymbolsInsideStrings() {
        String sql = """
                INSERT INTO Pokemon
                    (`ID_Pokemon`, `Pokemon`)
                VALUES
                    (83, 'Farfetch''d'),
                    (122, 'Mr. (Mime), Jr')
                ;
                """;

        List<Map<String, String>> rows = SqlInsertParser.parse(sql).get("Pokemon");

        assertThat(rows).extracting(row -> row.get("Pokemon")).containsExactly("Farfetch'd", "Mr. (Mime), Jr");
    }
}
