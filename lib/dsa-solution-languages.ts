import { cpp } from "@codemirror/lang-cpp";
import { go } from "@codemirror/lang-go";
import { java } from "@codemirror/lang-java";
import { javascript } from "@codemirror/lang-javascript";
import { python } from "@codemirror/lang-python";
import { rust } from "@codemirror/lang-rust";
import type { Extension } from "@codemirror/state";
import type { DsaSolutionLangId } from "@/lib/types";

export const DSA_SOLUTION_LANGS: {
  id: DsaSolutionLangId;
  label: string;
  extension: () => Extension;
}[] = [
  { id: "python", label: "Python", extension: () => python() },
  { id: "java", label: "Java", extension: () => java() },
  { id: "kotlin", label: "Kotlin", extension: () => java() },
  { id: "csharp", label: "C#", extension: () => cpp() },
  { id: "cpp", label: "C++", extension: () => cpp() },
  { id: "javascript", label: "JavaScript", extension: () => javascript({ jsx: false, typescript: false }) },
  {
    id: "typescript",
    label: "TypeScript",
    extension: () => javascript({ jsx: false, typescript: true }),
  },
  { id: "go", label: "Go", extension: () => go() },
  { id: "rust", label: "Rust", extension: () => rust() },
];

export const DSA_SOLUTION_LANG_IDS = DSA_SOLUTION_LANGS.map((x) => x.id);

export function getLangExtension(id: DsaSolutionLangId): Extension {
  const row = DSA_SOLUTION_LANGS.find((l) => l.id === id);
  return row ? row.extension() : python();
}
