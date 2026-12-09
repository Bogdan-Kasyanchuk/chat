import type { CSSProperties, FC, ReactNode } from 'react';

import classes from './ChatWallpaper.module.css';

type ChatWallpaperProps = {
    children: ReactNode,
    className?: string,
    style?: CSSProperties
};

// Тло розмови: суцільне --chat-bg (варіант A на канвасі прибрав крапковий візерунок)
const ChatWallpaper: FC<ChatWallpaperProps> = ({ children, className, style }) => (
    <main
        className={ className ? `${ classes.wallpaper } ${ className }` : classes.wallpaper }
        style={ style }
    >
        { children }
    </main>
);

export default ChatWallpaper;
