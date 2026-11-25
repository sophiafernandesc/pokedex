package br.pucminas.diaw.pokedex.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

/** Respondida como 409: o número da Pokédex já está em uso. */
public class PokemonAlreadyExistsException extends ResponseStatusException {

    public PokemonAlreadyExistsException(int id) {
        super(HttpStatus.CONFLICT, "Pokémon #" + id + " already exists");
    }
}
