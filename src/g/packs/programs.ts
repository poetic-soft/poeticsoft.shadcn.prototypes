/**
 * @deprecated El catálogo vive en public/bootstrap/programs.json (runtime).
 * Reexport de tipos/helpers por compat; usar bootstrap/load.ts.
 */
export type { ProgramBootstrap as ProgramDef } from "../bootstrap/types";
export {
  getProgramBootstrap as getProgram,
  listPrograms,
} from "../bootstrap/load";
