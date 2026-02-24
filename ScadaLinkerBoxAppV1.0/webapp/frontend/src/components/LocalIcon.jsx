import React from 'react';
import { Icon } from '@iconify/react';

const LocalIcon = ({ icon, width = 24, height = 24, ...props }) => {
  return <Icon icon={icon} width={width} height={height} {...props} />;
};

export default LocalIcon;

