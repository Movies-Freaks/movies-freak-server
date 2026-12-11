import type { Schema } from 'jsonschema';
import { WatchHubPrivacy } from 'moviesFreak/entities/types';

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

export const signInBody: Schema = {
  type: 'object',
  properties: {
    emailOrUsername: NonEmptyString,
    password: NonEmptyString
  },
  required: ['emailOrUsername', 'password']
};

export const createMovieBody: Schema = {
  type: 'object',
  properties: { imdbId: NonEmptyString },
  required: ['imdbId']
};

export const watchHubBody: Schema = {
  type: 'object',
  properties: {
    name: NonEmptyString,
    description: String,
    privacy: { type: 'string', enum: Object.values(WatchHubPrivacy) }
  },
  required: ['name', 'privacy']
};
