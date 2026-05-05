// Componente Empty State

import styles from './Common.module.css';
import { Button } from './Button';
import { Icon } from './Icon';

export const EmptyState = ({ 
  icon = 'file', 
  title, 
  description, 
  actionLabel, 
  onAction 
}) => {
  return (
    <div className={styles['empty-state']}>
      <div className={styles['empty-state-icon']}>
        <Icon name={icon} size={64} style={{ opacity: 0.3 }} />
      </div>
      <h3 className={styles['empty-state-title']}>{title}</h3>
      <p className={styles['empty-state-description']}>{description}</p>
      {actionLabel && onAction && (
        <Button variant="primary" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
};
