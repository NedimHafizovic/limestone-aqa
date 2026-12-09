import Ajv, { type AnySchema, type ValidateFunction } from 'ajv';
import addFormats from 'ajv-formats';
import userSchema from './user.schema.json';

export { userSchema };

const ajv = new Ajv({ allErrors: true, strict: true });
addFormats(ajv);

const compiled = new WeakMap<object, ValidateFunction>();

export interface SchemaResult {
  valid: boolean;
  /** Human-readable list of violations, empty when valid. */
  errors: string;
}

export function validateAgainst(schema: AnySchema, data: unknown): SchemaResult {
  const key = schema as object;
  let validate = compiled.get(key);
  if (!validate) {
    validate = ajv.compile(schema);
    compiled.set(key, validate);
  }
  const valid = validate(data);
  return { valid, errors: valid ? '' : ajv.errorsText(validate.errors, { separator: '\n', dataVar: 'body' }) };
}
