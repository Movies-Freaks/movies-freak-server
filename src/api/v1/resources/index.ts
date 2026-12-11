// Resources
import MovieResource from './movie';
import MoviesResource from './movies';
import ProfileResource from './profile';
import SignInResource from './signIn';
import SignUpResource from './signUp';
import WatchHubResource from './watchHub';
import WatchHubsResource from './watchHubs';

// Middlewares
import authenticate from '../middlewares/authenticate';
import parseQuerySort from '../middlewares/parseQuerySort';
import validateBody from '../middlewares/validateBody';
import { createMovieBody, signInBody, SignUpBody, watchHubBody } from '../schemas';
import { WatchHubPrivacy } from 'moviesFreak/entities/types';
import { isEmpty } from 'lodash';

export default class MoviesFreakAPI {
  private app: any;

  constructor(app: any) {
    this.app = app;
  }

  buildAPI() {
    const movieResource = new MovieResource();
    const moviesResource = new MoviesResource();
    const profileResource = new ProfileResource();
    const signInResource = new SignInResource();
    const signUpResource = new SignUpResource();
    const watchHubResource = new WatchHubResource();
    const watchHubsResource = new WatchHubsResource();

    this.app.registerResource('/movies', moviesResource, [
      parseQuerySort,
      validateBody('POST', createMovieBody, (body) => (
        isEmpty(body?.imdbId) ? 'MISSING_IMDB_ID' : undefined
      ))
    ]);
    this.app.registerResource('/movies/:movieId', movieResource);
    this.app.registerResource('/profile', profileResource, [authenticate]);
    this.app.registerResource('/signIn', signInResource, [validateBody('POST', signInBody)]);
    this.app.registerResource('/signUp', signUpResource, [validateBody('POST', SignUpBody)]);
    this.app.registerResource('/watchHubs', watchHubsResource, [
      authenticate,
      parseQuerySort,
      validateBody('POST', watchHubBody, (body) => (
        !Object.values(WatchHubPrivacy).includes(body?.privacy) ? 'PRIVACY_NOT_SUPPORTED' : undefined
      ))
    ]);
    this.app.registerResource('/watchHubs/:watchHubId', watchHubResource, [
      authenticate,
      validateBody('PUT', watchHubBody)
    ]);
  }
}
