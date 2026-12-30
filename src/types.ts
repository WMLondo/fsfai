export type PackageManager = "pnpm" | "npm" | "bun";
export type Framework = "nestjs" | "expo" | "nextjs";
export type AiAgent = "claude" | "other";
export type ExternalSkillId = "fernando-skills" | "project-charter-ia" | "apple-design";
/** Cómo se usa pixy-ui: `copy`, el código de cada componente en la app; `package`, los paquetes compilados. */
export type PixyUiMode = "copy" | "package";
export type ProjectKind = "apps" | "ui-library";
export type Orm = "drizzle" | "typeorm";
export type ExpoPackage =
  | "heroui-native"
  | "uniwind"
  | "keyboard-controller"
  | "better-auth"
  | "vector-icons"
  | "react-hook-form"
  | "tanstack-query"
  | "zod"
  | "flash-list";
export type NextPackage =
  | "better-auth"
  | "react-hook-form"
  | "zod"
  | "lucide-react"
  | "shadcn"
  | "nuqs"
  | "sonner"
  | "cn";

// `name`: nombre validado; carpeta apps/<name>. `pixyUi`: solo si se eligió pixy-ui como librería de UI.
export type AppSelection =
  | { framework: "nestjs"; name: string; orm: Orm }
  | { framework: "expo"; name: string; packages: ReadonlyArray<ExpoPackage>; pixyUi?: PixyUiMode }
  | { framework: "nextjs"; name: string; packages: ReadonlyArray<NextPackage>; pixyUi?: PixyUiMode };

export type NestAppSelection = Extract<AppSelection, { framework: "nestjs" }>;
export type ExpoAppSelection = Extract<AppSelection, { framework: "expo" }>;
export type NextAppSelection = Extract<AppSelection, { framework: "nextjs" }>;

type BaseProjectOptions = {
  name: string; // nombre validado del proyecto y de la carpeta
  packageManager: PackageManager;
  aiAgent: AiAgent;
  externalSkills: ReadonlyArray<ExternalSkillId>;
};

export type AppsProjectOptions = BaseProjectOptions & {
  kind: "apps";
  apps: ReadonlyArray<AppSelection>; // en orden: nestjs, expo, nextjs
};

export type UiLibraryProjectOptions = BaseProjectOptions & {
  kind: "ui-library";
  scope: string; // scope npm de los paquetes, con `@`: `@acme`
  apps: ReadonlyArray<AppSelection>; // vacío: sus apps (docs y storybooks) son fijas
};

export type ProjectOptions = AppsProjectOptions | UiLibraryProjectOptions;
