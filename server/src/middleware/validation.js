/**
 * Zod validation & parsing middleware factory.
 *
 * Validates req.body (or req.params when opts.useParams is true) against a zod
 * schema.  On success, REPLACES the target with the parsed output — this means
 * defaults are applied, extra keys are stripped, and coercion is applied.
 * Handlers receive the parsed data, not the raw input.
 *
 * Usage:
 *   router.post("/", validate(someSchema), handler);
 *   router.delete("/:id", validate(idParamsSchema, { useParams: true }), handler);
 */
export function validate(schema, opts = {}) {
  return (req, res, next) => {
    const target = opts.useParams ? req.params : req.body;
    const result = schema.safeParse(target);

    if (!result.success) {
      const { fieldErrors } = result.error.flatten();
      // Remove empty arrays from zod's flatten output
      const fields = {};
      for (const [k, v] of Object.entries(fieldErrors)) {
        if (v.length > 0) fields[k] = v;
      }
      return res.status(400).json({
        error: "请求参数校验失败",
        fields,
      });
    }

    if (opts.useParams) {
      req.params = result.data;
    } else {
      req.body = result.data;
    }
    next();
  };
}
