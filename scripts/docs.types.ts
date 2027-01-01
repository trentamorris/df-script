export type DocVisibility = "public" | "internal" | (string & {});

export interface DocDependencies {
  classes?: string[];
  constants?: string[];
  functions?: string[];
  types?: string[];
}

export interface DocExampleStep {
  code: string;
  output: string;
  rawOutput: string;
}

export interface DocParam {
  name: string;
  desc: string;
  type?: string;
  default?: string;
}

export interface DocTestSuite {
  count: number;
  githubUrl: string;
  cases?: string[];
}

export interface DocTests {
  bench?: DocTestSuite;
  test?: DocTestSuite;
  "test-d"?: DocTestSuite;
}

export interface DocTypeTreeNode {
  type: string;
  desc: string;
  optional: boolean;
  resolvedType?: string;
  variadic?: boolean;
  default?: string;
  properties?: Record<string, DocTypeTreeNode>;
}

export interface DocClassProperty {
  name: string;
  visibility: DocVisibility;
  type?: string;
}

export interface DocClassEntry {
  name: string;
  exported: boolean;
  visibility: DocVisibility;
  filePath: string;
  lineStart: number;
  lineEnd: number;
  desc?: string;
  constructor?: { signature: string } | Function;
  methods?: string[];
  getters?: string[];
  properties?: DocClassProperty[];
  url?: string;
  mcpUri?: string;
}

export interface DocConstantEntry {
  name: string;
  value: string;
  exported: boolean;
  visibility: DocVisibility;
  filePath: string;
  lineStart: number;
  lineEnd: number;
  type?: string;
  desc?: string;
  url?: string;
  mcpUri?: string;
}

export interface DocFunctionEntry {
  code: string;
  exported: boolean;
  filePath: string;
  lineStart: number;
  lineEnd: number;
  signature: string;
  visibility: DocVisibility;
  accessor?: string;
  callExpression?: string;
  dependencies?: DocDependencies;
  desc?: string;
  examples?: DocExampleStep[][];
  githubUrl?: string;
  namespace?: string | null;
  notes?: string[];
  params?: DocParam[];
  propertyAccess?: string;
  returns?: string;
  signatureDetailed?: string;
  tests?: DocTests;
  typeTree?: Record<string, DocTypeTreeNode>;
  url?: string;
  mcpUri?: string;
}

export interface DocTypeEntry {
  exported: boolean;
  filePath: string;
  lineStart: number;
  lineEnd: number;
  signature: string;
  visibility: DocVisibility;
  dependencies?: DocDependencies;
  desc?: string;
  internal?: boolean;
  properties?: Record<string, DocTypeTreeNode>;
  url?: string;
  mcpUri?: string;
}

export interface DocsJson {
  classes: Record<string, DocClassEntry>;
  constants: Record<string, DocConstantEntry>;
  functions: Record<string, DocFunctionEntry>;
  types: Record<string, DocTypeEntry>;
}
