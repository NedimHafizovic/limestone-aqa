import type { NewPost } from '../../src/api/models';
import { expect, test } from '../../src/fixtures';

const NON_PERSISTING_FAKE =
  'JSONPlaceholder fakes writes: POST /posts answers 201 with a new id but stores nothing, so GET of that id is 404. ' +
  'The 404 is asserted on purpose. If the service ever starts persisting, this test fails and the read-back ' +
  'should become "GET returns the created post".';

test.describe('POST /posts, then GET /posts/{id}', () => {
  test(
    'create returns 201 with the payload and a new id; read-back is 404 because the fake does not persist',
    { annotation: { type: 'non-persisting-fake', description: NON_PERSISTING_FAKE } },
    async ({ postsClient }) => {
      const payload: NewPost = {
        userId: 1,
        title: 'Limestone AQA create-and-read-back',
        body: 'Created by tests/api/posts.spec.ts',
      };

      const created = await test.step('POST /posts returns 201 and echoes the payload with a numeric id', async () => {
        const response = await postsClient.create(payload);
        expect(response.status).toBe(201);
        expect(response.body).toEqual({ ...payload, id: expect.any(Number) });
        return response.body;
      });

      await test.step('GET /posts/{id} returns 404: nothing was stored', async () => {
        const response = await postsClient.getById(created.id);
        expect(response.status, 'a 200 here means JSONPlaceholder now persists writes: revisit this test').toBe(404);
      });
    },
  );
});
