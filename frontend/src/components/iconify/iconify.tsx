import { Icon, type IconProps } from '@iconify/react';

export function Iconify({ icon, width = 20, ...props }: IconProps) {
  return <Icon icon={icon} width={width} height={width} {...props} />;
}
