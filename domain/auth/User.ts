export class User {
  constructor(
    readonly id: string,
    readonly email: string,
    readonly emailVerified: boolean,
  ) {
    if (!id) throw new Error("Id is required");
    if (!email) throw new Error("Email is required");
  }
}
