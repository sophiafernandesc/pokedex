package br.pucminas.diaw.pokedex.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

/**
 * Respondida como 400 para regras que dependem do banco ou do caminho da URL
 * e por isso não cabem em anotações de validação (ex.: tipo inexistente).
 */
public class InvalidPokemonException extends ResponseStatusException {

    public InvalidPokemonException(String reason) {
        super(HttpStatus.BAD_REQUEST, reason);
    }
}
