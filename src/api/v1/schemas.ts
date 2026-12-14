import type { Schema } from 'jsonschema';

const NonEmptyString: Schema = { type: 'string', minLength: 1 };
const String: Schema = { type: 'string' };
const Email: Schema = { type: 'string', format: 'email' };

export const SignUpBody: Schema = {
  type: 'object',
  properties: {
    name: String,
    firstLastName: String,
    secondLastName: String,
    email: Email,
    username: NonEmptyString,
    password: NonEmptyString
  },
  required: ['name', 'firstLastName', 'email', 'username', 'password']
};
