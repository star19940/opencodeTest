# Authentication Feature Management

## 目的
为项目提供 JWT 认证功能的最佳实践和实现指南，确保认证系统安全、可扩展且易于维护。

## 适用范围
- 用户管理系统的认证功能
- Node.js + Express + PostgreSQL 技术栈
- JWT 令牌认证
- 用户权限管理

## 认证架构

### 核心组件
- **Auth Middleware** - 认证中间件
- **Token Service** - JWT 令牌服务
- **Password Service** - 密码处理服务
- **User Model** - 用户数据模型
- **Auth Routes** - 认证路由

### 安全考虑
- 使用 bcryptjs 进行密码哈希
- JWT 令牌过期时间管理
- HTTPS 强制实施
- CSRF 保护
- 速率限制防止暴力破解

## 实现指南

### 1. JWT 配置
```javascript
// config/jwt.js
module.exports = {
  JWT_SECRET: process.env.JWT_SECRET,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  REFRESH_TOKEN_EXPIRES_IN: process.env.REFRESH_TOKEN_EXPIRES_IN || '30d',
};
```

### 2. 认证中间件
```javascript
// middleware/auth.js
const jwt = require('jsonwebtoken');
const jwtConfig = require('../config/jwt');

const authMiddleware = (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ message: 'Access denied' });
    }

    const decoded = jwt.verify(token, jwtConfig.JWT_SECRET);
    req.user = decoded;
    
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid token' });
  }
};

module.exports = authMiddleware;
```

### 3. 密码处理
```javascript
// utils/password.js
const bcrypt = require('bcryptjs');

class PasswordService {
  static async hashPassword(password) {
    const saltRounds = 12;
    return await bcrypt.hash(password, saltRounds);
  }

  static async verifyPassword(password, hash) {
    return await bcrypt.compare(password, hash);
  }

  static async isPasswordStrong(password) {
    // 至少8位，包含大小写字母和数字
    const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/;
    return regex.test(password);
  }
}

module.exports = PasswordService;
```

### 4. 刷新令牌
```javascript
// utils/refreshToken.js
const jwt = require('jsonwebtoken');
const jwtConfig = require('../config/jwt');

class RefreshTokenService {
  static generateRefreshToken(userId, refreshTokenSecret) {
    return jwt.sign(
      { userId, type: 'refresh' },
      refreshTokenSecret,
      { expiresIn: jwtConfig.REFRESH_TOKEN_EXPIRES_IN }
    );
  }

  static async generateNewAccessToken(refreshToken, userRepository) {
    try {
      const decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);
      const user = await userRepository.findById(decoded.userId);
      
      if (!user || !user.isActive) {
        throw new Error('Invalid refresh token');
      }

      return jwt.sign(
        { userId: user.id, email: user.email },
        jwtConfig.JWT_SECRET,
        { expiresIn: jwtConfig.JWT_EXPIRES_IN }
      );
    } catch (error) {
      throw new Error('Invalid refresh token');
    }
  }
}

module.exports = RefreshTokenService;
```

### 5. 认证路由
```javascript
// routes/auth.js
const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

router.post('/login', authController.login);
router.post('/register', authController.register);
router.post('/refresh', authController.refreshToken);

module.exports = router;
```

### 6. 认证控制器
```javascript
// controllers/authController.js
const userService = require('../services/userService');

class AuthController {
  static async login(req, res) {
    try {
      const { email, password } = req.body;
      
      if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required' });
      }

      const user = await userService.authenticateUser(email, password);
      
      if (!user) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      const token = userService.generateAccessToken(user);
      const refreshToken = userService.generateRefreshToken(user);

      res.json({
        message: 'Login successful',
        data: {
          user: userService.transformUserResponse(user),
          accessToken: token,
          refreshToken: refreshToken,
        },
      });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  static async register(req, res) {
    try {
      const { username, email, password, firstName, lastName } = req.body;
      
      const existingUser = await userService.findByEmail(email);
      if (existingUser) {
        return res.status(400).json({ message: 'Email already registered' });
      }

      const user = await userService.createUser({
        username,
        email,
        password,
        firstName,
        lastName,
      });

      const token = userService.generateAccessToken(user);
      const refreshToken = userService.generateRefreshToken(user);

      res.status(201).json({
        message: 'Registration successful',
        data: {
          user: userService.transformUserResponse(user),
          accessToken: token,
          refreshToken: refreshToken,
        },
      });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  static async refreshToken(req, res) {
    try {
      const { refreshToken } = req.body;
      
      if (!refreshToken) {
        return res.status(400).json({ message: 'Refresh token is required' });
      }

      const newAccessToken = await userService.refreshAccessToken(refreshToken);
      
      res.json({
        message: 'Token refreshed successfully',
        data: {
          accessToken: newAccessToken,
        },
      });
    } catch (error) {
      res.status(401).json({ message: 'Invalid refresh token' });
    }
  }
}

module.exports = AuthController;
```

## 最佳实践

### 1. 密码安全
- 使用 bcryptjs 进行密码哈希
- 设置足够高的工作因子（建议 12）
- 实施密码复杂度要求
- 禁止使用常见密码

### 2. 令牌管理
- 设置合理的过期时间
- 实现刷新令牌机制
- 安全存储刷新令牌
- 提供令牌撤销机制

### 3. 错误处理
- 不暴露敏感错误信息
- 使用标准化的错误响应
- 记录安全相关的日志
- 实施速率限制

### 4. 输入验证
- 验证所有认证输入
- 防止 SQL 注入
- 防止 XSS 攻击
- 验证邮箱格式

### 5. 安全头部
- 使用 Helmet 中间件
- 设置 CSP 头部
- 实施 HSTS
- 防止点击劫持

## 测试指南

### 单元测试
- 测试密码哈希和验证
- 测试令牌生成和验证
- 测试认证中间件
- 测试输入验证

### 集成测试
- 测试完整登录流程
- 测试令牌刷新
- 测试用户注册
- 测试错误处理

### 安全测试
- 测试弱密码处理
- 测试令牌过期处理
- 测试会话管理
- 测试攻击防御

## 部署考虑

### 环境配置
- 分离开发和生产配置
- 使用环境变量管理密钥
- 配置安全的 JWT 秘钥
- 设置适当的令牌过期时间

### 监控和日志
- 监控认证失败率
- 记录安全相关事件
- 设置异常警报
- 定期审计日志

### 性能优化
- 实施缓存策略
- 优化数据库查询
- 使用连接池
- 考虑水平扩展

## 常见问题解决

### 1. JWT 令牌过期
- 实现自动刷新机制
- 提供令牌过期前警告
- 允许用户重新认证

### 2. 密码重置
- 实现安全的密码重置流程
- 使用一次性令牌
- 设置令牌过期时间
- 发送重置链接到邮箱

### 3. 账户锁定
- 实施登录失败次数限制
- 临时锁定账户
- 提供解锁机制
- 发送安全通知

## 扩展功能

### 1. OAuth 2.0
- 集成第三方登录（Google、GitHub等）
- 实现授权码流程
- 管理访问令牌
- 支持刷新令牌

### 2. 多因素认证
- 实现短信验证
- 集成 TOTP（Google Authenticator）
- 支持硬件密钥
- 提供备用验证码

### 3. 权限管理
- 实现基于角色的访问控制（RBAC）
- 支持权限继承
- 动态权限分配
- 权限审计日志

## 审查检查清单

### 实现前检查
- [ ] 确定认证需求
- [ ] 选择合适的 JWT 库
- [ ] 规划令牌策略
- [ ] 设计密码策略

### 实现中检查
- [ ] 使用安全的密码哈希
- [ ] 实施输入验证
- [ ] 处理错误情况
- [ ] 添加适当的日志

### 实现后检查
- [ ] 运行安全测试
- [ ] 测试边界情况
- [ ] 验证性能表现
- [ ] 检查日志记录

### 部署前检查
- [ ] 验证环境配置
- [ ] 测试生产环境
- [ ] 检查监控配置
- [ ] 准备回滚计划