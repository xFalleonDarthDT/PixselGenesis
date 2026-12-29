import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
}

interface ErrorBoundaryProps {
  children: React.ReactNode;
  onReset?: () => void;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex-1 bg-[#0e1929] flex items-center justify-center p-6">
          <div className="frost-panel bg-[#132236] max-w-md w-full p-6 text-center flex flex-col items-center gap-4">
            <h3 className="font-heading font-bold text-xl text-white">
              Не удалось загрузить экран
            </h3>
            <p className="text-xs text-sky-200/85">
              Соединение с сервером обновилось. Нажмите «Повторить» или обновите страницу — ваш прогресс сохранён.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  this.setState({ hasError: false });
                  this.props.onReset?.();
                }}
                className="frost-btn bg-[#0284c7] px-4 py-2 text-xs font-bold text-white cursor-pointer"
              >
                Повторить
              </button>
              <button
                onClick={() => window.location.reload()}
                className="frost-btn bg-[#16a34a] px-4 py-2 text-xs font-bold text-white cursor-pointer"
              >
                Обновить страницу
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
