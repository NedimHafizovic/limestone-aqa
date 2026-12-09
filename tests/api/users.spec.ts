import { expect, test } from '../../src/fixtures';
import { userSchema } from '../../src/schemas';

test.describe('GET /users/{id}', () => {
  test('returns 200 and a body that satisfies the user contract', async ({ usersClient }) => {
    const response = await usersClient.getById(1);

    expect(response.status).toBe(200);
    expect(response.body).toMatchSchema(userSchema);
  });
});
