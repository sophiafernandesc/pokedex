package br.pucminas.diaw.pokedex.controller;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import br.pucminas.diaw.pokedex.repository.PokemonRepository;

/**
 * Testa os endpoints de ponta a ponta contra o MongoDB local, no banco
 * {@code pokedex-test} (perfil "test"), que o seeder popula com o script.
 * Requer o Mongo do compose.yaml rodando.
 */
@SpringBootTest
@ActiveProfiles("test")
class PokemonControllerTest {

    /** Número fora da faixa do script, usado pelos testes que escrevem no banco. */
    private static final int NEW_ID = 9001;

    @Autowired
    private WebApplicationContext context;

    @Autowired
    private PokemonRepository pokemonRepository;

    private MockMvc mvc;

    @BeforeEach
    void setUp() {
        mvc = MockMvcBuilders.webAppContextSetup(context).build();
    }

    @AfterEach
    void cleanUp() {
        pokemonRepository.deleteById(NEW_ID);
    }

    @Test
    void listsAllPokemonFromTheScriptInOrder() throws Exception {
        mvc.perform(get("/api/pokemons"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(151)))
                .andExpect(jsonPath("$[0].name").value("Bulbasaur"))
                .andExpect(jsonPath("$[0].types[1].name").value("Poison"));
    }

    @Test
    void findsPokemonByIdWithTheFrontendContract() throws Exception {
        mvc.perform(get("/api/pokemons/25"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(25))
                .andExpect(jsonPath("$.name").value("Pikachu"))
                .andExpect(jsonPath("$.stats.specialAttack").value(50))
                .andExpect(jsonPath("$.types[0].id").value(5))
                .andExpect(jsonPath("$.types[0].name").value("Electric"));
    }

    @Test
    void returnsMewWithAnEmptyTypeList() throws Exception {
        mvc.perform(get("/api/pokemons/151"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.types", hasSize(0)));
    }

    @Test
    void returns404ForUnknownPokemon() throws Exception {
        mvc.perform(get("/api/pokemons/999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.detail").value("Pokémon #999 not found"));
    }

    @Test
    void createsUpdatesAndDeletesAPokemon() throws Exception {
        mvc.perform(post("/api/pokemons").contentType(MediaType.APPLICATION_JSON).content(body(NEW_ID, "Chikorita", "[4]")))
                .andExpect(status().isCreated())
                .andExpect(header().string("Location", "/api/pokemons/" + NEW_ID))
                .andExpect(jsonPath("$.types[0].name").value("Grass"));

        mvc.perform(put("/api/pokemons/" + NEW_ID).contentType(MediaType.APPLICATION_JSON).content(body(NEW_ID, "  Bayleef  ", "[4, 8]")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Bayleef"))
                .andExpect(jsonPath("$.types", hasSize(2)));

        mvc.perform(get("/api/pokemons/" + NEW_ID))
                .andExpect(jsonPath("$.name").value("Bayleef"));

        mvc.perform(delete("/api/pokemons/" + NEW_ID))
                .andExpect(status().isNoContent());

        mvc.perform(get("/api/pokemons/" + NEW_ID))
                .andExpect(status().isNotFound());
    }

    @Test
    void rejectsCreatingAnExistingNumber() throws Exception {
        mvc.perform(post("/api/pokemons").contentType(MediaType.APPLICATION_JSON).content(body(25, "Copycat", "[5]")))
                .andExpect(status().isConflict());

        mvc.perform(get("/api/pokemons/25"))
                .andExpect(jsonPath("$.name").value("Pikachu"));
    }

    @Test
    void reportsValidationErrorsPerField() throws Exception {
        String invalid = """
                { "id": %d, "name": " ", "typeIds": [1, 2, 3],
                  "stats": { "hp": 0, "attack": 10, "defense": 10, "specialAttack": 10, "specialDefense": 10, "speed": 300 } }
                """.formatted(NEW_ID);

        mvc.perform(post("/api/pokemons").contentType(MediaType.APPLICATION_JSON).content(invalid))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.name").value("is required"))
                .andExpect(jsonPath("$.errors.typeIds").value("a Pokémon can have at most 2 types"))
                .andExpect(jsonPath("$.errors['stats.hp']").value("must be between 1 and 255"))
                .andExpect(jsonPath("$.errors['stats.speed']").value("must be between 1 and 255"));
    }

    @Test
    void reportsMissingStatsAsFieldErrors() throws Exception {
        String missingStats = """
                { "id": %d, "name": "Partial", "typeIds": [], "stats": { "hp": 10 } }
                """.formatted(NEW_ID);

        mvc.perform(post("/api/pokemons").contentType(MediaType.APPLICATION_JSON).content(missingStats))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors['stats.attack']").value("is required"))
                .andExpect(jsonPath("$.errors['stats.speed']").value("is required"));
    }

    @Test
    void rejectsUnknownOrRepeatedTypes() throws Exception {
        mvc.perform(post("/api/pokemons").contentType(MediaType.APPLICATION_JSON).content(body(NEW_ID, "Glitch", "[99]")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.detail").value("Type 99 does not exist"));

        mvc.perform(post("/api/pokemons").contentType(MediaType.APPLICATION_JSON).content(body(NEW_ID, "Glitch", "[4, 4]")))
                .andExpect(status().isBadRequest());
    }

    @Test
    void rejectsUpdateWhenBodyIdDiffersFromUrl() throws Exception {
        mvc.perform(put("/api/pokemons/25").contentType(MediaType.APPLICATION_JSON).content(body(26, "Raichu", "[5]")))
                .andExpect(status().isBadRequest());
    }

    @Test
    void returns404WhenUpdatingOrDeletingUnknownPokemon() throws Exception {
        mvc.perform(put("/api/pokemons/" + NEW_ID).contentType(MediaType.APPLICATION_JSON).content(body(NEW_ID, "Ghost", "[]")))
                .andExpect(status().isNotFound());

        mvc.perform(delete("/api/pokemons/" + NEW_ID))
                .andExpect(status().isNotFound());
    }

    @Test
    void allowsTheViteDevServerThroughCors() throws Exception {
        mvc.perform(options("/api/pokemons/25")
                        .header("Origin", "http://localhost:5174")
                        .header("Access-Control-Request-Method", "PUT"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:5174"));

        mvc.perform(options("/api/pokemons/25")
                        .header("Origin", "https://example.com")
                        .header("Access-Control-Request-Method", "DELETE"))
                .andExpect(status().isForbidden());
    }

    private static String body(int id, String name, String typeIds) {
        return """
                { "id": %d, "name": "%s", "typeIds": %s,
                  "stats": { "hp": 45, "attack": 49, "defense": 65, "specialAttack": 49, "specialDefense": 65, "speed": 45 } }
                """.formatted(id, name, typeIds);
    }
}
