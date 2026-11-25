package br.pucminas.diaw.pokedex.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

/** Respondida como 404 pelo {@link ApiExceptionHandler}. */
public class PokemonNotFoundException extends ResponseStatusException {

    public PokemonNotFoundException(int id) {
        super(HttpStatus.NOT_FOUND, "Pokémon #" + id + " not found");
    }
}
