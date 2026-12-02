import React from 'react';
import { Box, Flex } from '@chakra-ui/react';
import { LoginContainer } from '@/pageComponents/login';
import I18nLngSelector from '@/components/Select/I18nLngSelector';
import { useSystem } from '@fastgpt/web/hooks/useSystem';
import { type LoginSuccessResponseType } from '@fastgpt/global/openapi/support/user/account/login/api';
import { useSystemStore } from '@/web/common/system/useSystemStore';

type LoginModalProps = {
  onSuccess: (e: LoginSuccessResponseType) => any;
};

const LoginModal = ({ onSuccess }: LoginModalProps) => {
  const { isPc } = useSystem();
  const { feConfigs } = useSystemStore();

  return (
    <Flex
      alignItems={'center'}
      justifyContent={'center'}
      bg={'#F4FFF9'}
      userSelect={'none'}
      minH={'100vh'}
      p={[0, 3]}
      position="relative"
      overflow="hidden"
    >
      {/* Language selector - login page */}
      {isPc && (
        <Box
          position="absolute"
          top="32px"
          right="36px"
          zIndex={10}
          px={3}
          py={2}
          border="1px solid rgba(255, 255, 255, 0.34)"
          borderRadius="full"
          bg="rgba(255, 255, 255, 0.16)"
          color="white"
          backdropFilter="blur(16px)"
        >
          <I18nLngSelector />
        </Box>
      )}

      <Flex
        position="relative"
        alignItems="stretch"
        justifyContent="space-between"
        w={'100%'}
        h={['100vh', 'calc(100vh - 24px)']}
        minH={['100vh', '700px']}
        bg="linear-gradient(112deg, #84D8C9 0%, #68ACD8 43%, #3448EE 100%)"
        borderRadius={[0, '28px']}
        overflow="hidden"
      >
        <Box
          position="absolute"
          inset={0}
          pointerEvents="none"
          opacity={0.28}
          bgImage="linear-gradient(rgba(255,255,255,.18) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.18) 1px, transparent 1px)"
          bgSize="64px 64px"
          sx={{
            maskImage: 'linear-gradient(90deg, black, transparent 75%)',
            WebkitMaskImage: 'linear-gradient(90deg, black, transparent 75%)'
          }}
        />

        <Box
          display={['none', 'flex']}
          position="relative"
          zIndex={1}
          flex="1 1 58%"
          minW={0}
          px={[0, 10, 14]}
          py={[0, 12, 16]}
          flexDirection="column"
          justifyContent="space-between"
          color="white"
        >
          <Flex alignItems="center" gap={3}>
            <Box w="34px" h="1px" bg="white" />
            <Box fontSize="xs" fontWeight="semibold" letterSpacing="0.24em">
              FASTGPT · AI NATIVE PLATFORM
            </Box>
          </Flex>

          <Box my={10}>
            {['INTELLIGENCE', 'KNOWLEDGE', 'WORKFLOW', 'INNOVATION'].map((word) => (
              <Box
                key={word}
                fontSize={['48px', 'clamp(48px, 5.4vw, 92px)']}
                fontWeight="300"
                lineHeight="1.08"
                letterSpacing="-0.045em"
                color="transparent"
                sx={{
                  WebkitTextStroke: '1px rgba(255, 255, 255, 0.88)'
                }}
              >
                {word}
              </Box>
            ))}
          </Box>

          <Flex alignItems="flex-end" justifyContent="space-between" gap={8}>
            <Box maxW="420px">
              <Box fontSize="2xl" fontWeight="bold" letterSpacing="-0.02em">
                {feConfigs?.systemTitle || 'FastGPT'}
              </Box>
              <Box mt={2} fontSize="sm" lineHeight="1.8" color="rgba(255,255,255,.74)">
                Build intelligent agents with knowledge, workflow and reliable AI capabilities.
              </Box>
            </Box>
            <Box
              fontSize="clamp(72px, 8vw, 148px)"
              fontWeight="300"
              lineHeight="0.74"
              color="rgba(255,255,255,.08)"
            >
              AI
            </Box>
          </Flex>
        </Box>

        <Box
          display={['none', 'block']}
          position="absolute"
          top="-56px"
          right="44px"
          w="150px"
          h="150px"
          border="8px solid rgba(255,255,255,.92)"
          borderRadius="50%"
          pointerEvents="none"
        />

        <Flex
          flexDirection={'column'}
          justifyContent="center"
          w={['100%', 'min(520px, 42%)']}
          minW={[0, '460px']}
          h={['100%', 'auto']}
          m={[0, 5]}
          bg={['linear-gradient(145deg, #ECFFF8 0%, #DDEBFF 100%)', 'rgba(255,255,255,.92)']}
          px={['8', '70px']}
          py={['38px', '70px']}
          border="1px solid rgba(255,255,255,.62)"
          borderRadius={[0, '22px']}
          boxShadow={[
            '',
            '0 28px 80px rgba(22, 39, 147, 0.22), inset 0 1px 0 rgba(255,255,255,.72)'
          ]}
          position="relative"
          zIndex={1}
          backdropFilter="blur(22px)"
          overflowY="auto"
        >
          <LoginContainer onSuccess={onSuccess} />
        </Flex>
      </Flex>
    </Flex>
  );
};

export default LoginModal;
