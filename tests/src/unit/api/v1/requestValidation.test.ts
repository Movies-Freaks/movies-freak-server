import { APIError } from 'jesusx21/boardGame/types';

import APITestCase from '../apiTestCase';
import constants from 'tests/src/fixtures/constants';
import { Resources } from 'tests/src/fixtures/type';
import { WatchHubSchema } from 'database/schemas';

export class RequestValidationTest extends APITestCase {
  private watchHubId: string;

  async setUp() {
    super.setUp();
    await this.loadFixture(Resources.USERS);
    await this.loadFixture(Resources.SESSIONS);
    const watchHubs = await this.loadFixture(Resources.WATCH_HUBS);
    this.watchHubId = watchHubs[1].id as string;
  }

  async testRejectsInvalidSignUpBodies() {
    const payloads = [
      {},
      { name: 'Test', firstLastName: 'User', email: 'invalid', username: 'test', password: 'secret' },
      { name: 'Test', firstLastName: 'User', email: 'test@example.com', username: 123, password: 'secret' },
      []
    ];
    for (const payload of payloads) {
      const result = await this.simulatePost<APIError>({
        path: '/signUp', payload, statusCode: 400
      });
      this.assertThat(result.code).isEqual('INVALID_REQUEST_BODY');
      this.assertThat(Array.isArray(result.error?.errors)).isTrue();
    }
  }

  async testRejectsInvalidSignInBodies() {
    for (const payload of [{}, { emailOrUsername: 'test', password: 123 }]) {
      const result = await this.simulatePost<APIError>({
        path: '/signIn', payload, statusCode: 400
      });
      this.assertThat(result.code).isEqual('INVALID_REQUEST_BODY');
    }

    const missing = await this.simulatePost<APIError>({ path: '/signIn', statusCode: 400 });
    this.assertThat(missing.code).isEqual('INVALID_REQUEST_BODY');
  }

  async testRejectsInvalidMovieBodies() {
    const missing = await this.simulatePost<APIError>({
      path: '/movies', payload: {}, statusCode: 400
    });
    this.assertThat(missing.code).isEqual('MISSING_IMDB_ID');

    const invalid = await this.simulatePost<APIError>({
      path: '/movies', payload: { imdbId: ['invalid'] }, statusCode: 400
    });
    this.assertThat(invalid.code).isEqual('INVALID_REQUEST_BODY');
  }

  async testRejectsInvalidWatchHubBodies() {
    const missingName = await this.simulatePost<APIError>({
      path: '/watchHubs', token: constants.sessions.TOKEN_3,
      payload: { privacy: 'shared' }, statusCode: 400
    });
    this.assertThat(missingName.code).isEqual('INVALID_REQUEST_BODY');

    const invalidPrivacy = await this.simulatePost<APIError>({
      path: '/watchHubs', token: constants.sessions.TOKEN_3,
      payload: { name: 'Test', privacy: 'invalid' }, statusCode: 400
    });
    this.assertThat(invalidPrivacy.code).isEqual('PRIVACY_NOT_SUPPORTED');
  }

  async testAcceptsSharedPrivacy() {
    const result = await this.simulatePost<WatchHubSchema>({
      path: '/watchHubs', token: constants.sessions.TOKEN_3,
      payload: { name: 'Shared', privacy: 'shared' }
    });
    this.assertThat(result.privacy).isEqual('shared');
  }

  async testInvalidUpdateDoesNotModifyWatchHub() {
    const path = `/watchHubs/${this.watchHubId}`;
    const token = constants.sessions.TOKEN_3;
    const before = await this.simulateGet<WatchHubSchema>({ path, token });
    for (const payload of [{ name: 'Changed', privacy: 'invalid' }, { name: 'Changed' }]) {
      const result = await this.simulatePut<APIError>({ path, token, payload, statusCode: 400 });
      this.assertThat(result.code).isEqual('INVALID_REQUEST_BODY');
    }
    const after = await this.simulateGet<WatchHubSchema>({ path, token });
    this.assertThat(after.name).isEqual(before.name);
    this.assertThat(after.privacy).isEqual(before.privacy);
  }
}
