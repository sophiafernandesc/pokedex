package br.pucminas.diaw.pokedex.seed;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Extrai as linhas dos comandos {@code INSERT INTO ... VALUES ...;} do Script_Pokedex.sql.
 *
 * <p>Não é um parser de SQL completo: entende só o formato usado no script
 * (valores numéricos ou strings entre aspas simples, com {@code ''} como aspa
 * escapada, como em {@code 'Farfetch''d'}) e assume que não há {@code ;} dentro
 * das strings. CREATE TABLE e SELECT são ignorados.
 */
public final class SqlInsertParser {

    /** Grupos: 1 = tabela, 2 = colunas, 3 = bloco de tuplas após VALUES. */
    private static final Pattern INSERT = Pattern.compile(
            "INSERT INTO\\s+(\\w+)\\s*\\(([^)]*)\\)\\s*VALUES([^;]*);",
            Pattern.CASE_INSENSITIVE);

    /** Uma tupla "( ... )"; parênteses dentro de strings não a encerram. */
    private static final Pattern TUPLE = Pattern.compile("\\(((?:'(?:[^']|'')*'|[^()'])*)\\)");

    /** Um valor: grupo 1 = conteúdo da string, grupo 2 = número. */
    private static final Pattern VALUE = Pattern.compile("'((?:[^']|'')*)'|(-?\\d+)");

    private SqlInsertParser() {
    }

    /**
     * @return para cada tabela, suas linhas na ordem do script; cada linha mapeia
     *         nome da coluna (sem crases) para o valor como texto.
     */
    public static Map<String, List<Map<String, String>>> parse(String sql) {
        Map<String, List<Map<String, String>>> tables = new HashMap<>();
        Matcher insert = INSERT.matcher(sql);

        while (insert.find()) {
            List<String> columns = Arrays.stream(insert.group(2).split(","))
                    .map(column -> column.replace("`", "").trim())
                    .toList();
            List<Map<String, String>> rows = tables.computeIfAbsent(insert.group(1), table -> new ArrayList<>());

            Matcher tuple = TUPLE.matcher(insert.group(3));
            while (tuple.find()) {
                rows.add(toRow(columns, tuple.group(1)));
            }
        }
        return tables;
    }

    private static Map<String, String> toRow(List<String> columns, String tuple) {
        List<String> values = new ArrayList<>();
        Matcher value = VALUE.matcher(tuple);
        while (value.find()) {
            values.add(value.group(1) != null ? value.group(1).replace("''", "'") : value.group(2));
        }

        if (values.size() != columns.size()) {
            throw new IllegalArgumentException(
                    "Esperava " + columns.size() + " valores, mas encontrou " + values.size() + " em (" + tuple + ")");
        }

        Map<String, String> row = new LinkedHashMap<>();
        for (int i = 0; i < columns.size(); i++) {
            row.put(columns.get(i), values.get(i));
        }
        return row;
    }
}
