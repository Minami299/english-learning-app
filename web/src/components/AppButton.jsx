import React from 'react';

export default function AppButton({
  title,
  onClick,
  type = 'button',
  loading = false,
  disabled = false,
  variant = 'primary',
  fullWidth = true,
  style = {},
}) {
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      onClick={onClick}
      className={`ht-btn ht-btn-${variant}`}
      style={{
        width: fullWidth ? '100%' : 'auto',
        ...style,
      }}
    >
      {loading ? (
        <>
          <span className="ht-spinner" aria-hidden="true" />
          <span>Đang xử lý...</span>
        </>
      ) : (
        title
      )}
    </button>
  );
}
