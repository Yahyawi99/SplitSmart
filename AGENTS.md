# Project organization

- Put shared domain types in `src/types`.
- Put focused, reusable pure helpers in `src/utils`.
- Keep `src/features` functions focused on feature orchestration and domain workflows; delegate normalization, parsing, and formatting to the appropriate utility modules.
- Use the existing project folders for their intended responsibilities instead of putting unrelated work into a single feature file.
- Keep shadcn primitives in `src/components/ui`; put app-specific components in the relevant app component folders.
