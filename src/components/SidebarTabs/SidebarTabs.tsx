import { UnstyledButton, VisuallyHidden } from '@mantine/core';
import type { FC } from 'react';

import { badgeText } from '@/lib/unread';
import type { SidebarView } from '@/types/sidebar';

import classes from './SidebarTabs.module.css';

type SidebarTabsProps = {
    view: SidebarView,
    // Сума непрочитаних у не замʼючених чатах
    unread: number,
    onSelect: (view: SidebarView) => void
};

const TABS = [
    { view: 'chats', label: 'Chats' },
    { view: 'contacts', label: 'Contacts' },
    { view: 'settings', label: 'Settings' }
] as const;

// Канвас, варіант «Tabs under search» (артборди Chats, Contacts, Settings): вкладки 44 під пошуком бічної панелі
// на десктопі, поточна — кольору акценту з лінією 2 знизу, на «Chats» — лічильник непрочитаних
const SidebarTabs: FC<SidebarTabsProps> = ({ view, unread, onSelect }) => (
    <nav
        aria-label="Sections"
        className={ classes.tabs }
    >
        { TABS.map(({ view: tab, label }) => (
            <UnstyledButton
                key={ tab }
                className={ classes.tab }
                aria-current={ tab === view ? 'page' : undefined }
                onClick={ () => {
                    onSelect(tab);
                } }
            >
                { label }
                { tab === 'chats' && unread > 0 && (
                    <>
                        <span
                            className={ classes.badge }
                            aria-hidden
                        >
                            { badgeText(unread) }
                        </span>
                        { /* Ім'я вкладки для читача екрана: «Chats, 5 unread» */ }
                        <VisuallyHidden>{ `, ${ unread } unread` }</VisuallyHidden>
                    </>
                ) }
            </UnstyledButton>
        )) }
    </nav>
);

export default SidebarTabs;
