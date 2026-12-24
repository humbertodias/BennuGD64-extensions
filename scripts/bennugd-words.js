// Reserved words of bgdc (core/bgdc/src/c_main.c), grouped by how editors
// highlight them. bgdc ignores case. Shared by gen-syntax.js and the
// Tree-sitter grammar.
'use strict';

module.exports = {
    control: ['IF', 'ELSE', 'ELSEIF', 'ELIF', 'ELSIF', 'WHILE', 'REPEAT', 'UNTIL', 'FOR', 'FROM', 'TO',
        'STEP', 'LOOP', 'SWITCH', 'CASE', 'DEFAULT', 'BREAK', 'CONTINUE', 'RETURN', 'FRAME', 'YIELD', 'CLONE',
        'ONEXIT', 'ONERROR', 'ON', 'EXIT', 'ERROR', 'RESUME', 'NEXT', 'JMP', 'GOTO', 'CALL', 'DEBUG', 'BEGIN', 'END'],
    declaration: ['PROGRAM', 'PROCESS', 'FUNCTION', 'DECLARE', 'IMPORT', 'INCLUDE'],
    modifiers: ['GLOBAL', 'LOCAL', 'PUBLIC', 'PRIVATE', 'CONST', 'UNSIGNED', 'SIGNED', 'DUP'],
    types: ['INT', 'DWORD', 'WORD', 'BYTE', 'SHORT', 'CHAR', 'FLOAT', 'STRING', 'STRUCT', 'TYPE', 'POINTER'],
    wordOperators: ['AND', 'OR', 'XOR', 'NOT', 'BAND', 'BOR', 'BXOR', 'BNOT', 'MOD', 'SIZEOF', 'OFFSET'],
    language: ['TRUE', 'FALSE', 'NULL'],
    // Preprocessor directives (core/bgdc/src/token.c).
    directives: ['DEFINE', 'UNDEF', 'IFDEF', 'IFNDEF', 'IF', 'ELSE', 'ENDIF'],
    // Operators bgdc tokenizes, longest first.
    operators: ['<<=', '>>=', '==', '!=', '<>', '>=', '<=', '=>', '=<', '+=', '-=', '*=', '/=', '%=', '&=',
        '|=', '^=', '&&', '||', '^^', '++', '--', '<<', '>>', '..', '<', '>', '=', '+', '-', '*', '/', '%',
        '&', '|', '^', '~', '!', '?', ':']
};
