/**
 * Real output of the CodeLens engine for four versions of the same code.
 * Made with dist/codelens.mjs (commit 1dd16ca) on 23 Dec 2026:
 *   codelens review --base main --format json
 * Trace steps on the same line are joined, as in the app. `why` is explained by hand.
 */
export type Verdict = 'Changes needed' | 'Needs a look' | 'Ready to merge';

export interface CodeVersion {
  id: string;
  label: string;
  code: string[];
  verdict: Verdict;
  finding: { severity: 'Critical' | 'Medium'; title: string } | null;
  /** The path of the visitor's input, in order. Empty when it reaches nothing dangerous. */
  trace: Array<{ line: number; note: string }>;
  why: string;
}

export const codeVersions: CodeVersion[] = [
  {
    id: 'written',
    label: 'As written',
    code: [
      'function findOrders(status) {',
      "  const where = \"status = '\" + status + \"'\";",
      '  return db.query("SELECT * FROM orders WHERE " + where);',
      '}',
      '',
      'app.get("/orders", async (req, res) => {',
      '  const { status } = req.query;',
      '  res.json(await findOrders(status));',
      '});',
    ],
    verdict: 'Changes needed',
    finding: { severity: 'Critical', title: 'SQL built from request data' },
    trace: [
      { line: 7, note: 'req.query comes from the request, stored in status' },
      { line: 8, note: 'passed to findOrders()' },
      { line: 1, note: 'received as status' },
      { line: 2, note: 'stored in where' },
      { line: 3, note: 'used as SQL text' },
    ],
    why: 'A visitor can send a quote mark, close the text early and add SQL of their own.',
  },
  {
    id: 'strip',
    label: 'Strip a quote',
    code: [
      'function findOrders(status) {',
      "  const clean = status.replace(\"'\", \"\");",
      "  const where = \"status = '\" + clean + \"'\";",
      '  return db.query("SELECT * FROM orders WHERE " + where);',
      '}',
      '',
      'app.get("/orders", async (req, res) => {',
      '  const { status } = req.query;',
      '  res.json(await findOrders(status));',
      '});',
    ],
    verdict: 'Changes needed',
    finding: { severity: 'Critical', title: 'SQL built from request data' },
    trace: [
      { line: 8, note: 'req.query comes from the request, stored in status' },
      { line: 9, note: 'passed to findOrders()' },
      { line: 1, note: 'received as status' },
      { line: 2, note: 'stored in clean' },
      { line: 3, note: 'stored in where' },
      { line: 4, note: 'used as SQL text' },
    ],
    why: 'This removes only the first quote mark. A second one still gets through, so the path is still open.',
  },
  {
    id: 'allow',
    label: 'Allow known values',
    code: [
      'const KNOWN = ["open", "paid", "sent"];',
      '',
      'function findOrders(status) {',
      "  const where = \"status = '\" + status + \"'\";",
      '  return db.query("SELECT * FROM orders WHERE " + where);',
      '}',
      '',
      'app.get("/orders", async (req, res) => {',
      '  const { status } = req.query;',
      '  if (!KNOWN.includes(status)) return res.sendStatus(400);',
      '  res.json(await findOrders(status));',
      '});',
    ],
    verdict: 'Needs a look',
    finding: { severity: 'Medium', title: 'SQL assembled from variables' },
    trace: [],
    why: 'The input is checked against a list first, so the path is closed. CodeLens still asks you to look, because the query is assembled from variables.',
  },
  {
    id: 'separate',
    label: 'Send it separately',
    code: [
      'function findOrders(status) {',
      '  const sql = "SELECT * FROM orders WHERE status = $1";',
      '  return db.query(sql, [status]);',
      '}',
      '',
      'app.get("/orders", async (req, res) => {',
      '  const { status } = req.query;',
      '  res.json(await findOrders(status));',
      '});',
    ],
    verdict: 'Ready to merge',
    finding: null,
    trace: [],
    why: 'The value travels apart from the SQL text, so it can never change the query.',
  },
];
