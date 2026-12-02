import React, { useMemo } from 'react';
import { Box, type BoxProps, Flex, Link, type LinkProps } from '@chakra-ui/react';
import { useRouter } from 'next/router';
import { useUserStore } from '@/web/support/user/useUserStore';
import { useChatStore } from '@/web/core/chat/context/useChatStore';
import NextLink from 'next/link';
import Badge from '../Badge';
import Avatar from '@fastgpt/web/components/common/Avatar';
import MyIcon from '@fastgpt/web/components/common/Icon';
import { useTranslation } from 'next-i18next';
import { useSystemStore } from '@/web/common/system/useSystemStore';
import MyTooltip from '@fastgpt/web/components/common/MyTooltip';
import { getWebReqUrl } from '@fastgpt/web/common/system/utils';
import MyImage from '@fastgpt/web/components/common/Image/MyImage';
import { LOGO_ICON } from '@fastgpt/global/common/system/constants';

export enum NavbarTypeEnum {
  normal = 'normal',
  small = 'small'
}

const itemStyles: BoxProps & LinkProps = {
  my: 1.5,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  w: '50px',
  h: '58px',
  borderRadius: 'lg'
};
const hoverStyle: LinkProps = {
  _hover: {
    bg: 'rgba(255,255,255,.14)',
    color: 'white'
  }
};

const Navbar = ({ unread }: { unread: number }) => {
  const { t } = useTranslation();
  const router = useRouter();
  const { userInfo } = useUserStore();
  const { gitStar, feConfigs } = useSystemStore();
  const { lastChatAppId, lastPane } = useChatStore();

  const navbarList = useMemo(
    () => [
      {
        label: t('common:navbar.Chat'),
        icon: 'navbar/chatLight',
        activeIcon: 'navbar/chatFill',
        link: `/chat?appId=${lastChatAppId}&pane=${lastPane}`,
        activeLink: ['/chat']
      },
      {
        label: t('common:navbar.Studio'),
        icon: 'navbar/dashboardLight',
        activeIcon: 'navbar/dashboardFill',
        link: `/dashboard/agent`,
        activeLink: [
          '/dashboard/agent',
          '/dashboard/create',
          '/app/detail',
          '/dashboard/skill',
          '/skill/detail',
          '/dashboard/tool',
          '/dashboard/tool/marketplace',
          '/dashboard/systemTool',
          '/dashboard/templateMarket',
          '/dashboard/mcpServer',
          '/dashboard/evaluation',
          '/dashboard/evaluation/create'
        ]
      },
      {
        label: t('common:navbar.Datasets'),
        icon: 'navbar/datasetLight',
        activeIcon: 'navbar/datasetFill',
        link: `/dataset/list`,
        activeLink: ['/dataset/list', '/dataset/detail']
      },
      {
        label: t('common:navbar.Account'),
        icon: 'navbar/userLight',
        activeIcon: 'navbar/userFill',
        link: '/account/info',
        activeLink: [
          '/account/bill',
          '/account/info',
          '/account/customDomain',
          '/account/team',
          '/account/usage',
          '/account/thirdParty',
          '/account/apikey',
          '/account/setting',
          '/account/inform',
          '/account/model'
        ]
      },
      ...(userInfo?.username === 'root'
        ? [
            {
              label: t('common:navbar.Config'),
              icon: 'support/config/configLight',
              activeIcon: 'support/config/configFill',
              // 交给 /admin 入口页按部署形态与授权状态分发默认落地页
              link: '/admin',
              activePrefix: ['/admin'],
              activeLink: [] as string[]
            }
          ]
        : [])
    ],
    [lastChatAppId, lastPane, t, userInfo?.username]
  );

  return (
    <Flex
      flexDirection={'column'}
      alignItems={'center'}
      pt={6}
      h={'100%'}
      w={'100%'}
      userSelect={'none'}
      pb={2}
      bg="linear-gradient(180deg, #72CFC5 0%, #527FD9 46%, #3448EE 100%)"
      borderRight="1px solid rgba(255,255,255,.22)"
      boxShadow="8px 0 28px rgba(52,72,238,.12)"
    >
      {/* logo */}
      <Box
        flex={'0 0 auto'}
        mb={3}
        p={1.5}
        borderRadius="lg"
        bg="rgba(255,255,255,.92)"
        boxShadow="0 8px 20px rgba(37,58,170,.18)"
      >
        <MyImage w={7} h={7} src={LOGO_ICON} />
      </Box>
      {/* 导航列表 */}
      <Box flex={1}>
        {navbarList.map((item) => {
          const isActive =
            (item.activePrefix?.some((prefix) => router.pathname.startsWith(prefix)) ?? false) ||
            item.activeLink.includes(router.pathname);

          return (
            <Box
              key={item.link}
              {...itemStyles}
              {...(isActive
                ? {
                    bg: 'rgba(255,255,255,.94)',
                    boxShadow: '0 10px 24px rgba(28,45,145,.22)'
                  }
                : {
                    bg: 'transparent',
                    _hover: {
                      bg: 'rgba(255,255,255,.14)'
                    }
                  })}
              {...(item.link !== router.asPath
                ? {
                    onClick: () => {
                      if (item.link.startsWith('/chat')) {
                        window.open(getWebReqUrl(item.link), '_blank', 'noopener,noreferrer');
                        return;
                      }
                      router.push(item.link);
                    }
                  }
                : {})}
            >
              <MyIcon
                {...(isActive
                  ? {
                      name: item.activeIcon as any,
                      color: 'primary.600'
                    }
                  : {
                      name: item.icon as any,
                      color: 'rgba(255,255,255,.78)'
                    })}
                width={'24px'}
                height={'24px'}
              />
              <Box
                fontSize={'12px'}
                transform={'scale(0.9)'}
                mt={'5px'}
                lineHeight={1}
                color={isActive ? 'primary.700' : 'rgba(255,255,255,.82)'}
              >
                {item.label}
              </Box>
            </Box>
          );
        })}
      </Box>

      {unread > 0 && (
        <Box>
          <Link
            as={NextLink}
            {...itemStyles}
            {...hoverStyle}
            prefetch
            href={`/account/inform`}
            mb={0}
            color={'rgba(255,255,255,.82)'}
            height={'48px'}
          >
            <Badge count={unread}>
              <MyIcon name={'support/user/informLight'} width={'22px'} height={'22px'} />
            </Badge>
          </Link>
        </Box>
      )}

      {feConfigs?.navbarItems
        ?.filter((item) => item.isActive)
        .map((item) => (
          <MyTooltip key={item.id} label={item.name} placement={'right-end'}>
            <Link
              as={NextLink}
              href={item.url}
              target={'_blank'}
              {...itemStyles}
              {...hoverStyle}
              mt={0}
              color={'rgba(255,255,255,.82)'}
              height={'48px'}
            >
              <Avatar src={item.avatar} borderRadius={'md'} width={'26px'} height={'26px'} />
            </Link>
          </MyTooltip>
        ))}

      {feConfigs?.show_git && (
        <MyTooltip label={`Git Star: ${gitStar}`} placement={'right-end'}>
          <Link
            as={NextLink}
            href="https://github.com/labring/FastGPT"
            target={'_blank'}
            {...itemStyles}
            {...hoverStyle}
            mt={0}
            color={'rgba(255,255,255,.82)'}
            height={'48px'}
          >
            <MyIcon name={'common/gitInlight'} width={'26px'} height={'26px'} />
          </Link>
        </MyTooltip>
      )}

      <Box
        flex={'0 0 auto'}
        mb={4}
        cursor={'pointer'}
        p="2px"
        border="1px solid rgba(255,255,255,.72)"
        borderRadius="50%"
        onClick={() => router.push('/account/info')}
      >
        <Avatar w={8} src={userInfo?.avatar} borderRadius={'50%'} />
      </Box>
    </Flex>
  );
};

export default Navbar;
