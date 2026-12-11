import { Schema, validate } from 'jsonschema';
import { HTTPBadInput } from 'jesusx21/boardGame';
import { Json, Request } from 'jesusx21/boardGame/types';

type ValidationDetail = {
  path: (string | number)[],
  message: string
};

class InvalidRequestBody extends Error {
  constructor(public errors: ValidationDetail[]) {
    super('Request body does not match the endpoint schema');

    this.name = 'InvalidRequestBody';
  }
}

export default function validateBody(
  method: string,
  schema: Schema,
  getErrorCode?: (body: Json) => string | undefined
) {
  return (request: Request & { method: string }) => {
    if (request.method !== method) return;

    const result = validate(request.body ?? null, schema);
    if (result.valid) return;

    const code = getErrorCode?.(request.body) ?? 'INVALID_REQUEST_BODY';
    const errors = result.errors.map(({ path, message }) => ({ path, message }));

    throw new HTTPBadInput(code, new InvalidRequestBody(errors));
  };
}
