type EnvIssue = {
  readonly message: string;
  readonly path?: ReadonlyArray<PropertyKey | { readonly key: PropertyKey }>;
};

/** `VARIABLE: mensaje; OTRA: mensaje` a partir de los issues de Standard Schema. */
export function formatEnvIssues(issues: ReadonlyArray<EnvIssue>): string {
  return issues
    .map(({ message, path = [] }) => {
      const name = path.map((segment) => String(typeof segment === 'object' ? segment.key : segment)).join('.');
      return `${name}: ${message}`;
    })
    .join('; ');
}
