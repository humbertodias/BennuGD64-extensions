/**
 * Tree-sitter grammar for BennuGD PRG sources, for editor highlighting.
 *
 * It reads tokens and bracket groups rather than full statements, so code
 * that bgdc rejects still highlights. Reserved words are identifiers; the
 * highlight queries tell them apart. Only the words that start a
 * declaration are tokens, so the outline can find processes and functions.
 * Lexical rules follow bgdc's tokenizer (core/bgdc/src/token.c): no
 * backslash escapes in strings, and h/o/b suffixes for hex, octal and
 * binary numbers.
 */
/* eslint-disable no-undef */
const words = require('../scripts/bennugd-words.js');

// bgdc ignores case: `Process`, `PROCESS` and `process` are one word.
const ci = word => new RegExp(word.split('').map(c =>
    /[a-z]/i.test(c) ? `[${c.toLowerCase()}${c.toUpperCase()}]` : c).join(''));
const keyword = word => alias(token(prec(1, ci(word))), word.toLowerCase());

module.exports = grammar({
    name: 'bennugd',

    extras: $ => [/\s/, $.comment],

    rules: {
        source_file: $ => repeat($._item),

        _item: $ => choice(
            $.program_declaration,
            $.declaration,
            $.call,
            $.parenthesized,
            $.bracketed,
            $.braced,
            $.preprocessor,
            $.string,
            $.number,
            $.identifier,
            $.operator,
            ';', ',', '.'
        ),

        program_declaration: $ => seq(keyword('PROGRAM'), field('name', $.identifier)),

        // PROCESS / FUNCTION [return type words] name ( parameters )
        declaration: $ => prec(2, seq(
            field('kind', choice(keyword('PROCESS'), keyword('FUNCTION'))),
            repeat(choice($.identifier, '*')),
            field('name', alias($.identifier, $.function_name)),
            field('parameters', $.parenthesized)
        )),

        call: $ => prec(1, seq(
            field('name', alias($.identifier, $.function_name)),
            field('arguments', $.parenthesized)
        )),

        parenthesized: $ => seq('(', repeat($._item), ')'),
        bracketed: $ => seq('[', repeat($._item), ']'),
        braced: $ => seq('{', repeat($._item), '}'),

        preprocessor: $ => token(seq('#', /[ \t]*/, /[A-Za-z]+/)),

        comment: $ => token(choice(
            seq('//', /[^\n]*/),
            seq('/*', /[^*]*\*+([^/*][^*]*\*+)*/, '/')
        )),

        string: $ => token(choice(
            seq('"', /[^"]*/, '"'),
            seq("'", /[^']*/, "'")
        )),

        number: $ => token(choice(
            /[0-9][0-9A-Fa-f]*[hH]/,
            /[0-7]+[oO]/,
            /[01]+[bB]/,
            /[0-9]+(\.[0-9]+)?/
        )),

        identifier: $ => /[A-Za-z_][A-Za-z0-9_]*/,

        operator: $ => choice(...words.operators)
    }
});
