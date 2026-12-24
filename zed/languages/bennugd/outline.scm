(program_declaration
  "program" @context
  name: (identifier) @name) @item

(declaration
  ["process" "function"] @context
  name: (function_name) @name) @item
