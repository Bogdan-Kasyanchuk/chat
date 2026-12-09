import { Text, Title } from '@mantine/core';
import { useQuery } from 'convex/react';
import type { FC } from 'react';

import AccountSettings from '@/components/AccountSettings';
import AppearanceSettings from '@/components/AppearanceSettings';
import AvatarUpload from '@/components/AvatarUpload';
import ProfileSettings from '@/components/ProfileSettings';
import SoundSettings from '@/components/SoundSettings';
import useIsDesktop from '@/hooks/useIsDesktop';
import { api } from '@convex/_generated/api';

import classes from './SettingsPanel.module.css';

// Артборди Settings і MobileSettings: профіль, звуки, тема й акаунт у бічній панелі.
// На десктопі над панеллю — вкладки бічної панелі, на телефоні — заголовок екрана 32 і нижні вкладки
const SettingsPanel: FC = () => {
    const me = useQuery(api.users.me);
    const isDesktop = useIsDesktop();

    return (
        <section
            aria-label="Settings"
            className={ classes.panel }
        >
            <div className={ classes.content }>
                { !isDesktop && (
                    <Title
                        order={ 1 }
                        className={ classes.title }
                    >
                        Settings
                    </Title>
                ) }
                { me && (
                    <>
                        <section
                            aria-label="Profile"
                            className={ classes.profile }
                        >
                            <AvatarUpload
                                userId={ me.id }
                                name={ me.name }
                                avatar={ me.avatar }
                            />
                            <div className={ classes.person }>
                                <Text
                                    fz={ 20 }
                                    fw={ 700 }
                                    lh={ 1.2 }
                                    className={ classes.text }
                                >
                                    { me.name }
                                </Text>
                                <Text
                                    size="sm"
                                    c="var(--chat-muted)"
                                    className={ classes.text }
                                >
                                    { me.email }
                                </Text>
                            </div>
                        </section>
                        <ProfileSettings name={ me.name } />
                        <SoundSettings sound={ me.sound } />
                        <AppearanceSettings />
                        <AccountSettings />
                    </>
                ) }
            </div>
        </section>
    );
};

export default SettingsPanel;
