import { CouldNotSignUp, EmailAlreadyUsed, UsernameAlreadyUsed } from './errors';
import { Database } from 'database';
import { EmailAlreadyExists, UsernameAlreadyExists } from 'database/stores/errors';
import { Session, User } from './entities';

export default class SignUp {
  constructor(
    private database: Database,
    private email: string,
    private username: string,
    private password: string,
    private name?: string,
    private firstLastName?: string,
    private secondLastName?: string
  ) {}

  async execute() {
    let user: User;

    try {
      user = await this.createUser();
    } catch (error: any) {
      if (error instanceof UsernameAlreadyExists) {
        throw new UsernameAlreadyUsed(this.username, error);
      }
      if (error instanceof EmailAlreadyExists) {
        throw new EmailAlreadyUsed(this.email, error);
      }

      throw new CouldNotSignUp(error);
    }

    let session: Session;

    try {
      session = await this.createSession(user);
    } catch (error: any) {
      throw new CouldNotSignUp(error);
    }

    return session;
  }

  protected async createUser() {
    const user = new User({
      email: this.email,
      name: this.name,
      username: this.username,
      firstLastName: this.firstLastName ?? this.username,
      secondLastName: this.secondLastName,
    });

    user.addPassword(this.password);

    return await this.database.users.create(user);
  }

  protected async createSession(user: User) {
    const session = Session
      .createForUser(user)
      .generateToken()
      .activateToken();

    return this.database.sessions.create(session);
  }
}
