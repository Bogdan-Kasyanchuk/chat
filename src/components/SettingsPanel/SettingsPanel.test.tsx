import { screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';

import { renderWithProviders } from '@/test/render';
import { mockViewport } from '@/test/viewport';

import SettingsPanel from './SettingsPanel';

const me = { id: 'u1', name: 'Olena Kovalenko', email: 'olena@example.com', avatar: null, sound: 'classic' };

vi.mock('convex/react', () => ({
    useQuery: () => me,
    useMutation: () => vi.fn(),
    useAction: () => vi.fn()
}));

vi.mock('@convex-dev/auth/react', () => ({ useAuthActions: () => ({ signOut: vi.fn() }) }));

// Артборд Settings: профіль (фото 104, ім'я, пошта), поле Name, розділи з заголовками 14 / 600 muted
test('the settings panel has the profile and the four sections of the canvas', () => {
    mockViewport(true);
    renderWithProviders(<SettingsPanel />);

    const panel = screen.getByRole('region', { name: 'Settings' });

    expect(panel).toBeTruthy();
    expect(screen.getByText('olena@example.com')).toBeTruthy();
    expect(screen.getByLabelText('Name')).toBeTruthy();
    expect(screen.getByRole('region', { name: 'Profile' })).toBeTruthy();

    const headings = screen.getAllByRole('heading', { level: 3 }).map(heading => heading.textContent);

    expect(headings).toEqual([ 'Notifications and sounds', 'Appearance', 'Account' ]);
});

// Канвас, варіант «Tabs under search»: на десктопі розділи перемикають вкладки над панеллю, стрілки «назад» немає
test('on the desktop the panel has neither a heading nor a back arrow', () => {
    mockViewport(true);
    renderWithProviders(<SettingsPanel />);

    expect(screen.queryByRole('heading', { level: 1 })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Back to chats' })).toBeNull();
});

// Артборд MobileSettings: заголовок екрана 32, назад ведуть нижні вкладки
test('on the phone the panel is a screen with a Settings heading and no arrow', () => {
    renderWithProviders(<SettingsPanel />);

    expect(screen.getByRole('heading', { level: 1, name: 'Settings' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Back to chats' })).toBeNull();
});
