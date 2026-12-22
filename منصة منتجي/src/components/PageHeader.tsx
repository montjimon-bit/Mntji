import React from 'react';

interface PageHeaderProps {
  title: string;
  text?: string;
  children?: React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({ title, text, children }) => (
  <header className="space-y-3">
    <h1 className="text-3xl sm:text-4xl text-ink">{title}</h1>
    {text && <p className="text-base text-ink-2 leading-relaxed max-w-2xl">{text}</p>}
    {children && <div className="flex flex-wrap items-center gap-3 pt-2">{children}</div>}
  </header>
);
