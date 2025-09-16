/**
 * 简化版安装向导页面
 * 提供类似传统PHP应用的安装体验，只需两步即可完成安装：配置数据库和创建管理员账户
 */
"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Progress } from "@/components/ui/progress"
import { CheckCircle, XCircle, Loader2, Database, User, Shield } from "lucide-react"

export default function SimpleInstallPage() {
  // 安装步骤
  const [currentStep, setCurrentStep] = useState(1)
  const totalSteps = 3
  
  // 数据库配置
  const [dbConfig, setDbConfig] = useState({
    host: "localhost",
    port: "3306",
    database: "",
    username: "",
    password: "",
    type: "mysql" // 默认使用MySQL
  })
  
  // 管理员账户
  const [adminAccount, setAdminAccount] = useState({
    username: "admin",
    password: "",
    confirmPassword: "",
    email: ""
  })
  
  // 系统状态
  const [systemStatus, setSystemStatus] = useState({
    dbConnection: false,
    dbTables: false,
    adminCreated: false
  })
  
  // 加载状态
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  
  // 测试数据库连接并创建表
  const setupDatabase = async () => {
    setIsLoading(true)
    setError("")
    
    try {
      if (!dbConfig.database || !dbConfig.username) {
        setError("请填写数据库名称和用户名")
        setIsLoading(false)
        return
      }
      
      // 测试数据库连接
        // 测试数据库连接
        const testResponse = await fetch('/api/install/simple', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            action: 'testDbConnection',
            dbConfig: dbConfig
          }),
        })
      
      const testData = await testResponse.json()
      
      if (!testData.success) {
        setError(testData.message || "数据库连接失败")
        setIsLoading(false)
        return
      }
      
      setSystemStatus(prev => ({
        ...prev,
        dbConnection: true
      }))
      
      // 创建数据库表
      const createResponse = await fetch('/api/install/simple', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          action: 'createDbTables',
          dbConfig: dbConfig
        }),
      })
      
      const createData = await createResponse.json()
      
      if (createData.success) {
        setSystemStatus(prev => ({
          ...prev,
          dbTables: true
        }))
        setCurrentStep(2)
      } else {
        setError(createData.message || "创建数据库表失败")
      }
    } catch (err) {
      setError("数据库设置失败: " + (err as Error).message)
    } finally {
      setIsLoading(false)
    }
  }
  
  // 创建管理员账户并完成安装
  const completeInstall = async () => {
    setIsLoading(true)
    setError("")
    
    // 验证表单
    if (!adminAccount.username || !adminAccount.password || !adminAccount.email) {
      setError("请填写所有必填字段")
      setIsLoading(false)
      return
    }
    
    if (adminAccount.password !== adminAccount.confirmPassword) {
      setError("两次输入的密码不一致")
      setIsLoading(false)
      return
    }
    
    try {
      // 创建管理员账户
      const response = await fetch('/api/install/simple', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          action: 'createAdminAccount',
          dbConfig: dbConfig,
          adminConfig: adminAccount
        }),
      })
      
      const data = await response.json()
      
      if (data.success) {
        // 标记安装完成
        await fetch('/api/install/simple/complete', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ 
            dbConfig: dbConfig
          }),
        })
        
        setSystemStatus(prev => ({
          ...prev,
          adminCreated: true
        }))
        setSuccess("安装完成！您现在可以使用管理员账户登录后台。")
        setCurrentStep(3) // 跳转到完成页面
        
        // 3秒后重定向到登录页面
        setTimeout(() => {
          window.location.href = '/admin/login'
        }, 3000)
      } else {
        setError(data.message || "创建管理员账户失败")
      }
    } catch (err) {
      setError("安装失败: " + (err as Error).message)
    } finally {
      setIsLoading(false)
    }
  }
  
  // 渲染步骤1：数据库配置
  const renderDbConfigStep = () => (
    <div>
      <div className="flex items-center justify-center mb-6">
        <div className="bg-blue-100 p-3 rounded-full">
          <Database className="text-blue-600" size={32} />
        </div>
      </div>
      
      <h2 className="text-2xl font-bold mb-2 text-center">数据库配置</h2>
      <p className="text-gray-600 mb-6 text-center">请输入您的数据库连接信息</p>
      
      <div className="space-y-4 mb-6">
        <div>
          <Label htmlFor="dbType">数据库类型</Label>
          <select
            id="dbType"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={dbConfig.type}
            onChange={(e) => setDbConfig({...dbConfig, type: e.target.value})}
          >
            <option value="mysql">MySQL / MariaDB</option>
            <option value="sqlite">SQLite</option>
          </select>
        </div>
        
        {dbConfig.type === 'mysql' && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="dbHost">数据库主机</Label>
                <Input
                  id="dbHost"
                  value={dbConfig.host}
                  onChange={(e) => setDbConfig({...dbConfig, host: e.target.value})}
                  placeholder="localhost"
                />
              </div>
              <div>
                <Label htmlFor="dbPort">数据库端口</Label>
                <Input
                  id="dbPort"
                  value={dbConfig.port}
                  onChange={(e) => setDbConfig({...dbConfig, port: e.target.value})}
                  placeholder="3306"
                />
              </div>
            </div>
            
            <div>
              <Label htmlFor="dbUser">数据库用户名 *</Label>
              <Input
                id="dbUser"
                value={dbConfig.username}
                onChange={(e) => setDbConfig({...dbConfig, username: e.target.value})}
                placeholder="root"
                required
              />
            </div>
            
            <div>
              <Label htmlFor="dbPass">数据库密码</Label>
              <Input
                id="dbPass"
                type="password"
                value={dbConfig.password}
                onChange={(e) => setDbConfig({...dbConfig, password: e.target.value})}
                placeholder="••••••••"
              />
            </div>
          </>
        )}
        
        <div>
          <Label htmlFor="dbName">数据库名称 *</Label>
          <Input
            id="dbName"
            value={dbConfig.database}
            onChange={(e) => setDbConfig({...dbConfig, database: e.target.value})}
            placeholder={dbConfig.type === 'sqlite' ? "custom.db" : "bookmark_nav"}
            required
          />
          {dbConfig.type === 'sqlite' && (
            <p className="text-sm text-gray-500 mt-1">SQLite数据库将保存在项目目录中</p>
          )}
        </div>
      </div>
      
      <Button 
        onClick={setupDatabase} 
        disabled={isLoading}
        className="w-full"
      >
        {isLoading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            正在连接数据库并创建表...
          </>
        ) : "连接数据库并继续"}
      </Button>
    </div>
  )
  
  // 渲染步骤2：管理员账户
  const renderAdminAccountStep = () => (
    <div>
      <div className="flex items-center justify-center mb-6">
        <div className="bg-green-100 p-3 rounded-full">
          <User className="text-green-600" size={32} />
        </div>
      </div>
      
      <h2 className="text-2xl font-bold mb-2 text-center">创建管理员账户</h2>
      <p className="text-gray-600 mb-6 text-center">请设置管理员账户信息，用于登录管理后台</p>
      
      <div className="space-y-4 mb-6">
        <div>
          <Label htmlFor="adminUser">管理员用户名 *</Label>
          <Input
            id="adminUser"
            value={adminAccount.username}
            onChange={(e) => setAdminAccount({...adminAccount, username: e.target.value})}
            placeholder="admin"
            required
          />
        </div>
        
        <div>
          <Label htmlFor="adminEmail">管理员邮箱 *</Label>
          <Input
            id="adminEmail"
            type="email"
            value={adminAccount.email}
            onChange={(e) => setAdminAccount({...adminAccount, email: e.target.value})}
            placeholder="admin@example.com"
            required
          />
        </div>
        
        <div>
          <Label htmlFor="adminPass">管理员密码 *</Label>
          <Input
            id="adminPass"
            type="password"
            value={adminAccount.password}
            onChange={(e) => setAdminAccount({...adminAccount, password: e.target.value})}
            placeholder="••••••••"
            required
          />
        </div>
        
        <div>
          <Label htmlFor="adminConfirmPass">确认密码 *</Label>
          <Input
            id="adminConfirmPass"
            type="password"
            value={adminAccount.confirmPassword}
            onChange={(e) => setAdminAccount({...adminAccount, confirmPassword: e.target.value})}
            placeholder="••••••••"
            required
          />
        </div>
      </div>
      
      <div className="flex gap-3">
        <Button 
          variant="outline" 
          onClick={() => setCurrentStep(1)}
          className="flex-1"
        >
          上一步
        </Button>
        <Button 
          onClick={completeInstall} 
          disabled={isLoading}
          className="flex-1"
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              正在完成安装...
            </>
          ) : "完成安装"}
        </Button>
      </div>
    </div>
  )
  
  // 渲染完成页面
  const renderCompleteStep = () => (
    <div className="text-center">
      <div className="flex items-center justify-center mb-6">
        <div className="bg-green-100 p-3 rounded-full">
          <Shield className="text-green-600" size={32} />
        </div>
      </div>
      
      <CheckCircle className="text-green-500 mx-auto mb-4" size={64} />
      <h1 className="text-3xl font-bold mb-4">安装完成！</h1>
      <p className="text-gray-600 mb-8">您的书签导航系统已成功安装</p>
      
      <div className="bg-green-50 p-6 rounded-lg mb-8">
        <h2 className="text-xl font-semibold mb-4">接下来您可以：</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
          <div className="bg-white p-4 rounded-lg">
            <h3 className="font-semibold mb-2">访问前台网站</h3>
            <p className="text-sm text-gray-600 mb-3">点击下方按钮访问您的书签导航网站</p>
            <Button className="w-full" onClick={() => window.location.href = '/'}>访问网站</Button>
          </div>
          <div className="bg-white p-4 rounded-lg">
            <h3 className="font-semibold mb-2">登录管理后台</h3>
            <p className="text-sm text-gray-600 mb-3">使用您创建的管理员账户登录后台管理</p>
            <Button variant="outline" className="w-full" onClick={() => window.location.href = '/admin'}>登录后台</Button>
          </div>
        </div>
      </div>
      
      <Alert>
        <AlertDescription>
          <strong>重要提示：</strong>安装完成后，建议删除 install 目录或重命名，以提高系统安全性。
          <br />
          <strong>自动重定向：</strong>页面将在3秒后自动跳转到管理后台登录页面。
        </AlertDescription>
      </Alert>
    </div>
  )
  
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-center">书签导航系统安装向导</CardTitle>
          <CardDescription className="text-center">
            步骤 {currentStep} / {totalSteps}
          </CardDescription>
          <Progress value={(currentStep / totalSteps) * 100} className="w-full" />
        </CardHeader>
        <CardContent className="space-y-6">
          {error && (
            <Alert variant="destructive">
              <XCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          
          {success && (
            <Alert>
              <CheckCircle className="h-4 w-4" />
              <AlertDescription>{success}</AlertDescription>
            </Alert>
          )}
          
          {currentStep === 1 && renderDbConfigStep()}
          {currentStep === 2 && renderAdminAccountStep()}
          {currentStep === 3 && renderCompleteStep()}
        </CardContent>
      </Card>
    </div>
  )
}