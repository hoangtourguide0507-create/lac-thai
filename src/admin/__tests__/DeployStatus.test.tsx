import { render, screen, waitFor } from '@testing-library/react';
import { DeployStatus } from '../components/DeployStatus';
import { FakeClient } from './fakeClient';

const run = (over: object) => ({ status: 'completed', conclusion: 'success', htmlUrl: 'https://x.test/r', createdAt: '', headSha: 'abc', ...over });

describe('DeployStatus', () => {
  it.each([
    [run({}), null, 'Website đã cập nhật'],
    [run({ status: 'in_progress', conclusion: null }), null, 'Đang cập nhật website…'],
    [run({ conclusion: 'failure' }), null, 'Cập nhật website lỗi – xem chi tiết'],
    [run({}), 'newer', 'Đang chờ cập nhật website…'],
  ])('shows the state of the last deploy', async (deploy, sha, text) => {
    const fake = new FakeClient();
    fake.deploy = deploy;
    render(<DeployStatus client={fake.asClient()} lastSaveSha={sha} intervalMs={5} />);
    await waitFor(() => expect(screen.getByText(text).tagName).toBe('A'));
  });

  it('keeps checking until the saved change is deployed, then links to the run', async () => {
    const fake = new FakeClient();
    fake.deploy = null;
    const { unmount } = render(<DeployStatus client={fake.asClient()} lastSaveSha="c1" intervalMs={5} />);
    expect(await screen.findByText('Đang chờ cập nhật website…')).toBeInTheDocument();
    fake.deploy = run({ headSha: 'c1' });
    expect(await screen.findByRole('link', { name: 'Website đã cập nhật' })).toHaveAttribute('href', 'https://x.test/r');
    unmount();
  });

  it('says it does not know when the deploy cannot be read', async () => {
    const fake = new FakeClient();
    fake.deploy = null;
    render(<DeployStatus client={fake.asClient()} lastSaveSha={null} />);
    expect(await screen.findByText('Website: chưa rõ trạng thái')).toBeInTheDocument();
  });
});
