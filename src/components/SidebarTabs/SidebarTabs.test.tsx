import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test, vi } from 'vitest';

import { renderWithProviders } from '@/test/render';

import SidebarTabs from './SidebarTabs';

// Канвас, варіант «Tabs under search»: вкладки «Chats», «Contacts», «Settings» під пошуком бічної панелі на десктопі
test('the sidebar tabs mark the current section and switch sections', async () => {
    const onSelect = vi.fn();

    renderWithProviders(
        <SidebarTabs
            view="contacts"
            unread={ 0 }
            onSelect={ onSelect }
        />
    );

    expect(screen.getByRole('navigation', { name: 'Sections' })).toBeTruthy();
    expect(screen.getAllByRole('button').map(tab => tab.textContent)).toEqual([ 'Chats', 'Contacts', 'Settings' ]);
    expect(screen.getByRole('button', { name: 'Contacts' }).getAttribute('aria-current')).toBe('page');
    expect(screen.getByRole('button', { name: 'Chats' }).getAttribute('aria-current')).toBeNull();

    await userEvent.setup().click(screen.getByRole('button', { name: 'Settings' }));

    expect(onSelect).toHaveBeenCalledWith('settings');
});

// Лічильник — як на нижніх вкладках телефона: прихований від читача екрана, а сама вкладка звучить «Chats, 5 unread»
test('the Chats tab carries the unread counter up to 99+', () => {
    const { rerender } = renderWithProviders(
        <SidebarTabs
            view="chats"
            unread={ 5 }
            onSelect={ vi.fn() }
        />
    );

    const counter = screen.getByText('5');

    expect(counter.getAttribute('aria-hidden')).toBe('true');
    expect(screen.getByRole('button', { name: 'Chats, 5 unread' })).toBeTruthy();

    rerender(
        <SidebarTabs
            view="chats"
            unread={ 120 }
            onSelect={ vi.fn() }
        />
    );

    expect(screen.getByText('99+')).toBeTruthy();
});
