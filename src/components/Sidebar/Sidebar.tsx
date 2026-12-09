import { ActionIcon } from '@mantine/core';
import { IconPencil } from '@tabler/icons-react';
import { useQuery } from 'convex/react';
import { type CSSProperties, type FC, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router';

import AddContactModal from '@/components/AddContactModal';
import BottomTabs from '@/components/BottomTabs';
import ChatList from '@/components/ChatList';
import ContactsPanel from '@/components/ContactsPanel';
import SettingsPanel from '@/components/SettingsPanel';
import SidebarHeader from '@/components/SidebarHeader';
import SidebarTabs from '@/components/SidebarTabs';
import useIsDesktop from '@/hooks/useIsDesktop';
import { unreadTotal } from '@/lib/unread';
import type { SidebarView } from '@/types/sidebar';
import { api } from '@convex/_generated/api';

import classes from './Sidebar.module.css';

const TITLES = { chats: 'Chats', contacts: 'Contacts', settings: 'Settings' } as const;

// Mantine ставить --ai-color інлайн-стилем з varsResolver; style застосовується після нього
const ACCENT_ICON = { '--ai-color': 'var(--chat-accent-text)' } as CSSProperties;

// Відкритий Add contact — запис в історії (?add=contact): системний «назад» закриває діалог чи екран телефона
const ADD_PARAM = 'add';

// Бічна панель: на десктопі розділи перемикають вкладки під пошуком (у налаштуваннях — вкладки без пошуку),
// на телефоні — нижні вкладки й заголовок екрана. Налаштування — панель на місці списку, розмова праворуч лишається
const Sidebar: FC = () => {
    const isDesktop = useIsDesktop();
    // Той самий запит, що й у ChatList: Convex-клієнт зводить однакові підписки в одну
    const chats = useQuery(api.chats.list);
    const [ view, setView ] = useState<SidebarView>('chats');
    const [ search, setSearch ] = useState('');
    const [ params, setParams ] = useSearchParams();
    const location = useLocation();
    const navigate = useNavigate();
    const adding = params.get(ADD_PARAM) === 'contact';
    const searchRef = useRef<HTMLInputElement>(null);
    // «New chat» зникає разом зі списком чатів: фокус переходить у пошук контактів
    const focusSearch = useRef(false);

    useEffect(() => {
        if (focusSearch.current) {
            focusSearch.current = false;
            searchRef.current?.focus();
        }
    }, [ view ]);

    const unread = unreadTotal(chats);

    // focus — перемкнули кнопкою, що зникає; на телефоні фокус у пошуку відкрив би клавіатуру, тож лише десктоп
    const select = (next: SidebarView, focus = false) => {
        focusSearch.current = focus && isDesktop;
        setView(next);
        setSearch('');
    };

    const addContact = () => {
        setParams(current => {
            current.set(ADD_PARAM, 'contact');

            return current;
        }, { state: { addContact: true } });
    };

    // Відкрили кнопкою — повертаємось на запис назад; прийшли за посиланням з ?add — просто прибираємо параметр
    const closeAddContact = () => {
        if ((location.state as { addContact?: boolean } | null)?.addContact) {
            void navigate(-1);

            return;
        }

        setParams(current => {
            current.delete(ADD_PARAM);

            return current;
        }, { replace: true });
    };

    const newChat = (
        <ActionIcon
            variant={ isDesktop ? 'filled' : 'subtle' }
            size={ isDesktop ? 50 : undefined }
            aria-label="New chat"
            className={ isDesktop ? classes.fab : classes.newChat }
            style={ isDesktop ? undefined : ACCENT_ICON }
            onClick={ () => {
                select('contacts', true);
            } }
        >
            <IconPencil
                size={ isDesktop ? 24 : 22 }
                aria-hidden
            />
        </ActionIcon>
    );

    const list = view === 'chats'
        ? (
            <ChatList
                search={ search }
                footer={ isDesktop ? newChat : undefined }
                onAddContact={ addContact }
            />
        )
        : (
            <ContactsPanel
                search={ search }
                onAddContact={ addContact }
                onOpened={ () => {
                    select('chats');
                } }
            />
        );

    // Вкладки десктопа стоять на тому самому місці в усіх розділах: інакше React перемонтує їх і натиснута вкладка
    // втратить фокус. У налаштуваннях пошуку немає — вкладки зверху
    return (
        <aside className={ classes.sidebar }>
            { view !== 'settings' && (
                <SidebarHeader
                    title={ isDesktop ? undefined : TITLES[ view ] }
                    end={ view === 'chats' ? newChat : undefined }
                    searchLabel={ view === 'chats' ? 'Search' : 'Search contacts' }
                    search={ search }
                    searchRef={ searchRef }
                    onSearch={ setSearch }
                />
            ) }
            { isDesktop && (
                <SidebarTabs
                    view={ view }
                    unread={ unread }
                    onSelect={ select }
                />
            ) }
            { view === 'settings' ? <SettingsPanel /> : <div className={ classes.list }>{ list }</div> }
            { !isDesktop && (
                <BottomTabs
                    view={ view }
                    unread={ unread }
                    onSelect={ select }
                />
            ) }
            <AddContactModal
                opened={ adding }
                backLabel={ view === 'chats' ? 'Back to chats' : 'Back to contacts' }
                onClose={ closeAddContact }
                onOpened={ () => {
                    select('chats');
                } }
            />
        </aside>
    );
};

export default Sidebar;
