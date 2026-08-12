import {
  Dimensions,
  ImageStyle,
  Keyboard,
  PixelRatio,
  StyleSheet,
  TextStyle,
  ViewStyle,
} from 'react-native';

const DESIGN_WIDTH = 375;
const DESIGN_HEIGHT = 812;

export const REST_TIME = 20;

export const getScreenSize = () => {
  return {
    width: Dimensions.get('window').width,
    height: Dimensions.get('window').height,
  };
};

export const getWidth = (value: number) => {
  return PixelRatio.roundToNearestPixel(
    value * (getScreenSize().width / DESIGN_WIDTH),
  );
};

export const getHeight = (value: number) => {
  return PixelRatio.roundToNearestPixel(
    value * (getScreenSize().height / DESIGN_HEIGHT),
  );
};

export const getMargin = (value: number, isHorizontal: boolean = false) => {
  return isHorizontal ? getWidth(value) : getHeight(value);
};

export const screenWidth = Dimensions.get('window').width;
export const screenHeight = Dimensions.get('window').height;

export const nameRegex = /^[a-zA-Z\s\-']+$/;
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const UPPERCASE_REGEX = /[A-Z]/;
export const LOWER_REGEX = /[a-z]/;
export const NUMBER_REGEX = /\d/;
export const SPECIALCHAR_REGEX = /[!@#$%^&*(),.?":{}|<>]/;
export const PHONE_REGEX = /^\d+$/;

export const isNotEmpty = (value: string | null | undefined) => {
  if (value === undefined || value === null) {
    return false;
  }
  if (typeof value === 'string') {
    return value.trim().length > 1;
  }
  return true;
};

export const isEmpty = (value: string | Array<unknown>): boolean => {
  if (typeof value === 'string') {
    return value.trim().length === 0;
  }
  if (Array.isArray(value)) {
    return value.length === 0;
  }
  return true;
};

type Style = ViewStyle | TextStyle | ImageStyle;

export const composeStyle = (style1: Style, style2: Style) => {
  return StyleSheet.compose(style1, style2);
};

export const flattenStyle = (style1: Style, style2: Style) => {
  return StyleSheet.flatten([style1, style2]);
};

export const WITHOUT_BOTTOM_SAFE_AREA_EDGES = ['top', 'left', 'right'] as const;
export const SAFE_AREA_EDGES = ['top', 'left', 'right', 'bottom'] as const;

export const getShadowStyle = (
  shadowColor: string = '#909090',
  elevation: number = 2,
) => {
  return {
    shadowColor,
    shadowOffset: {
      width: 2,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation,
  };
};

export const hideKeyboard = () => {
  Keyboard.dismiss();
};

export const stringify = (value: unknown) => JSON.stringify(value);

export const parse = (value: string) => JSON.parse(value);

export const isUrl = (value: unknown) => {
  if (typeof value === 'string') {
    return value.includes('http') || value.includes('https');
  }
  return false;
};

export const cleanPhone = (phone: string) => {
  return phone.replace(/[\s-]/g, '');
};

export const toTitleCase = (str: string) => {
  return str.replace(/\w\S*/g, (txt: string) => {
    return txt.charAt(0).toUpperCase() + txt.slice(1).toLowerCase();
  });
};
