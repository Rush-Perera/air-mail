import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../wayfinder'
/**
* @see \Laravel\Fortify\Http\Controllers\AuthenticatedSessionController::login
 * @see vendor/laravel/fortify/src/Http/Controllers/AuthenticatedSessionController.php:47
 * @route '/login'
 */
export const login = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: login.url(options),
    method: 'get',
})

login.definition = {
    methods: ["get","head"],
    url: '/login',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \Laravel\Fortify\Http\Controllers\AuthenticatedSessionController::login
 * @see vendor/laravel/fortify/src/Http/Controllers/AuthenticatedSessionController.php:47
 * @route '/login'
 */
login.url = (options?: RouteQueryOptions) => {
    return login.definition.url + queryParams(options)
}

/**
* @see \Laravel\Fortify\Http\Controllers\AuthenticatedSessionController::login
 * @see vendor/laravel/fortify/src/Http/Controllers/AuthenticatedSessionController.php:47
 * @route '/login'
 */
login.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: login.url(options),
    method: 'get',
})
/**
* @see \Laravel\Fortify\Http\Controllers\AuthenticatedSessionController::login
 * @see vendor/laravel/fortify/src/Http/Controllers/AuthenticatedSessionController.php:47
 * @route '/login'
 */
login.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: login.url(options),
    method: 'head',
})

    /**
* @see \Laravel\Fortify\Http\Controllers\AuthenticatedSessionController::login
 * @see vendor/laravel/fortify/src/Http/Controllers/AuthenticatedSessionController.php:47
 * @route '/login'
 */
    const loginForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: login.url(options),
        method: 'get',
    })

            /**
* @see \Laravel\Fortify\Http\Controllers\AuthenticatedSessionController::login
 * @see vendor/laravel/fortify/src/Http/Controllers/AuthenticatedSessionController.php:47
 * @route '/login'
 */
        loginForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: login.url(options),
            method: 'get',
        })
            /**
* @see \Laravel\Fortify\Http\Controllers\AuthenticatedSessionController::login
 * @see vendor/laravel/fortify/src/Http/Controllers/AuthenticatedSessionController.php:47
 * @route '/login'
 */
        loginForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: login.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    login.form = loginForm
/**
* @see \Laravel\Fortify\Http\Controllers\AuthenticatedSessionController::logout
 * @see vendor/laravel/fortify/src/Http/Controllers/AuthenticatedSessionController.php:100
 * @route '/logout'
 */
export const logout = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: logout.url(options),
    method: 'post',
})

logout.definition = {
    methods: ["post"],
    url: '/logout',
} satisfies RouteDefinition<["post"]>

/**
* @see \Laravel\Fortify\Http\Controllers\AuthenticatedSessionController::logout
 * @see vendor/laravel/fortify/src/Http/Controllers/AuthenticatedSessionController.php:100
 * @route '/logout'
 */
logout.url = (options?: RouteQueryOptions) => {
    return logout.definition.url + queryParams(options)
}

/**
* @see \Laravel\Fortify\Http\Controllers\AuthenticatedSessionController::logout
 * @see vendor/laravel/fortify/src/Http/Controllers/AuthenticatedSessionController.php:100
 * @route '/logout'
 */
logout.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: logout.url(options),
    method: 'post',
})

    /**
* @see \Laravel\Fortify\Http\Controllers\AuthenticatedSessionController::logout
 * @see vendor/laravel/fortify/src/Http/Controllers/AuthenticatedSessionController.php:100
 * @route '/logout'
 */
    const logoutForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: logout.url(options),
        method: 'post',
    })

            /**
* @see \Laravel\Fortify\Http\Controllers\AuthenticatedSessionController::logout
 * @see vendor/laravel/fortify/src/Http/Controllers/AuthenticatedSessionController.php:100
 * @route '/logout'
 */
        logoutForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: logout.url(options),
            method: 'post',
        })
    
    logout.form = logoutForm
/**
 * @see routes/web.php:15
 * @route '/'
 */
export const home = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: home.url(options),
    method: 'get',
})

home.definition = {
    methods: ["get","head"],
    url: '/',
} satisfies RouteDefinition<["get","head"]>

/**
 * @see routes/web.php:15
 * @route '/'
 */
home.url = (options?: RouteQueryOptions) => {
    return home.definition.url + queryParams(options)
}

/**
 * @see routes/web.php:15
 * @route '/'
 */
home.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: home.url(options),
    method: 'get',
})
/**
 * @see routes/web.php:15
 * @route '/'
 */
home.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: home.url(options),
    method: 'head',
})

    /**
 * @see routes/web.php:15
 * @route '/'
 */
    const homeForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: home.url(options),
        method: 'get',
    })

            /**
 * @see routes/web.php:15
 * @route '/'
 */
        homeForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: home.url(options),
            method: 'get',
        })
            /**
 * @see routes/web.php:15
 * @route '/'
 */
        homeForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: home.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    home.form = homeForm
/**
* @see \App\Http\Controllers\WorkspaceController::dashboard
 * @see app/Http/Controllers/WorkspaceController.php:17
 * @route '/dashboard'
 */
export const dashboard = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: dashboard.url(options),
    method: 'get',
})

dashboard.definition = {
    methods: ["get","head"],
    url: '/dashboard',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\WorkspaceController::dashboard
 * @see app/Http/Controllers/WorkspaceController.php:17
 * @route '/dashboard'
 */
dashboard.url = (options?: RouteQueryOptions) => {
    return dashboard.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\WorkspaceController::dashboard
 * @see app/Http/Controllers/WorkspaceController.php:17
 * @route '/dashboard'
 */
dashboard.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: dashboard.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\WorkspaceController::dashboard
 * @see app/Http/Controllers/WorkspaceController.php:17
 * @route '/dashboard'
 */
dashboard.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: dashboard.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\WorkspaceController::dashboard
 * @see app/Http/Controllers/WorkspaceController.php:17
 * @route '/dashboard'
 */
    const dashboardForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: dashboard.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\WorkspaceController::dashboard
 * @see app/Http/Controllers/WorkspaceController.php:17
 * @route '/dashboard'
 */
        dashboardForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: dashboard.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\WorkspaceController::dashboard
 * @see app/Http/Controllers/WorkspaceController.php:17
 * @route '/dashboard'
 */
        dashboardForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: dashboard.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    dashboard.form = dashboardForm
/**
* @see \App\Http\Controllers\MessageController::syncMail
 * @see app/Http/Controllers/MessageController.php:16
 * @route '/sync/{id}'
 */
export const syncMail = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: syncMail.url(args, options),
    method: 'post',
})

syncMail.definition = {
    methods: ["post"],
    url: '/sync/{id}',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\MessageController::syncMail
 * @see app/Http/Controllers/MessageController.php:16
 * @route '/sync/{id}'
 */
syncMail.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { id: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    id: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        id: args.id,
                }

    return syncMail.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\MessageController::syncMail
 * @see app/Http/Controllers/MessageController.php:16
 * @route '/sync/{id}'
 */
syncMail.post = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: syncMail.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\MessageController::syncMail
 * @see app/Http/Controllers/MessageController.php:16
 * @route '/sync/{id}'
 */
    const syncMailForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: syncMail.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\MessageController::syncMail
 * @see app/Http/Controllers/MessageController.php:16
 * @route '/sync/{id}'
 */
        syncMailForm.post = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: syncMail.url(args, options),
            method: 'post',
        })
    
    syncMail.form = syncMailForm
/**
* @see \App\Http\Controllers\MessageController::markMail
 * @see app/Http/Controllers/MessageController.php:23
 * @route '/messages/{id}'
 */
export const markMail = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: markMail.url(args, options),
    method: 'patch',
})

markMail.definition = {
    methods: ["patch"],
    url: '/messages/{id}',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\MessageController::markMail
 * @see app/Http/Controllers/MessageController.php:23
 * @route '/messages/{id}'
 */
markMail.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { id: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    id: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        id: args.id,
                }

    return markMail.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\MessageController::markMail
 * @see app/Http/Controllers/MessageController.php:23
 * @route '/messages/{id}'
 */
markMail.patch = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: markMail.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\MessageController::markMail
 * @see app/Http/Controllers/MessageController.php:23
 * @route '/messages/{id}'
 */
    const markMailForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: markMail.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PATCH',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\MessageController::markMail
 * @see app/Http/Controllers/MessageController.php:23
 * @route '/messages/{id}'
 */
        markMailForm.patch = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: markMail.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    markMail.form = markMailForm
/**
* @see \App\Http\Controllers\CampaignController::batch
 * @see app/Http/Controllers/CampaignController.php:49
 * @route '/campaigns'
 */
export const batch = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: batch.url(options),
    method: 'post',
})

batch.definition = {
    methods: ["post"],
    url: '/campaigns',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\CampaignController::batch
 * @see app/Http/Controllers/CampaignController.php:49
 * @route '/campaigns'
 */
batch.url = (options?: RouteQueryOptions) => {
    return batch.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\CampaignController::batch
 * @see app/Http/Controllers/CampaignController.php:49
 * @route '/campaigns'
 */
batch.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: batch.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\CampaignController::batch
 * @see app/Http/Controllers/CampaignController.php:49
 * @route '/campaigns'
 */
    const batchForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: batch.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\CampaignController::batch
 * @see app/Http/Controllers/CampaignController.php:49
 * @route '/campaigns'
 */
        batchForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: batch.url(options),
            method: 'post',
        })
    
    batch.form = batchForm
/**
* @see \App\Http\Controllers\CampaignController::previewBatch
 * @see app/Http/Controllers/CampaignController.php:42
 * @route '/campaigns/preview'
 */
export const previewBatch = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: previewBatch.url(options),
    method: 'post',
})

previewBatch.definition = {
    methods: ["post"],
    url: '/campaigns/preview',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\CampaignController::previewBatch
 * @see app/Http/Controllers/CampaignController.php:42
 * @route '/campaigns/preview'
 */
previewBatch.url = (options?: RouteQueryOptions) => {
    return previewBatch.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\CampaignController::previewBatch
 * @see app/Http/Controllers/CampaignController.php:42
 * @route '/campaigns/preview'
 */
previewBatch.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: previewBatch.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\CampaignController::previewBatch
 * @see app/Http/Controllers/CampaignController.php:42
 * @route '/campaigns/preview'
 */
    const previewBatchForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: previewBatch.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\CampaignController::previewBatch
 * @see app/Http/Controllers/CampaignController.php:42
 * @route '/campaigns/preview'
 */
        previewBatchForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: previewBatch.url(options),
            method: 'post',
        })
    
    previewBatch.form = previewBatchForm
/**
* @see \App\Http\Controllers\CampaignController::controlBatch
 * @see app/Http/Controllers/CampaignController.php:67
 * @route '/campaigns/{id}'
 */
export const controlBatch = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: controlBatch.url(args, options),
    method: 'patch',
})

controlBatch.definition = {
    methods: ["patch"],
    url: '/campaigns/{id}',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\CampaignController::controlBatch
 * @see app/Http/Controllers/CampaignController.php:67
 * @route '/campaigns/{id}'
 */
controlBatch.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { id: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    id: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        id: args.id,
                }

    return controlBatch.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\CampaignController::controlBatch
 * @see app/Http/Controllers/CampaignController.php:67
 * @route '/campaigns/{id}'
 */
controlBatch.patch = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: controlBatch.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\CampaignController::controlBatch
 * @see app/Http/Controllers/CampaignController.php:67
 * @route '/campaigns/{id}'
 */
    const controlBatchForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: controlBatch.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PATCH',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\CampaignController::controlBatch
 * @see app/Http/Controllers/CampaignController.php:67
 * @route '/campaigns/{id}'
 */
        controlBatchForm.patch = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: controlBatch.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    controlBatch.form = controlBatchForm
/**
* @see \App\Http\Controllers\CampaignController::exportBatch
 * @see app/Http/Controllers/CampaignController.php:88
 * @route '/campaigns/{id}'
 */
export const exportBatch = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: exportBatch.url(args, options),
    method: 'get',
})

exportBatch.definition = {
    methods: ["get","head"],
    url: '/campaigns/{id}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\CampaignController::exportBatch
 * @see app/Http/Controllers/CampaignController.php:88
 * @route '/campaigns/{id}'
 */
exportBatch.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { id: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    id: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        id: args.id,
                }

    return exportBatch.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\CampaignController::exportBatch
 * @see app/Http/Controllers/CampaignController.php:88
 * @route '/campaigns/{id}'
 */
exportBatch.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: exportBatch.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\CampaignController::exportBatch
 * @see app/Http/Controllers/CampaignController.php:88
 * @route '/campaigns/{id}'
 */
exportBatch.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: exportBatch.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\CampaignController::exportBatch
 * @see app/Http/Controllers/CampaignController.php:88
 * @route '/campaigns/{id}'
 */
    const exportBatchForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: exportBatch.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\CampaignController::exportBatch
 * @see app/Http/Controllers/CampaignController.php:88
 * @route '/campaigns/{id}'
 */
        exportBatchForm.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: exportBatch.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\CampaignController::exportBatch
 * @see app/Http/Controllers/CampaignController.php:88
 * @route '/campaigns/{id}'
 */
        exportBatchForm.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: exportBatch.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    exportBatch.form = exportBatchForm
/**
* @see \App\Http\Controllers\CampaignController::suppress
 * @see app/Http/Controllers/CampaignController.php:80
 * @route '/suppression'
 */
export const suppress = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: suppress.url(options),
    method: 'post',
})

suppress.definition = {
    methods: ["post"],
    url: '/suppression',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\CampaignController::suppress
 * @see app/Http/Controllers/CampaignController.php:80
 * @route '/suppression'
 */
suppress.url = (options?: RouteQueryOptions) => {
    return suppress.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\CampaignController::suppress
 * @see app/Http/Controllers/CampaignController.php:80
 * @route '/suppression'
 */
suppress.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: suppress.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\CampaignController::suppress
 * @see app/Http/Controllers/CampaignController.php:80
 * @route '/suppression'
 */
    const suppressForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: suppress.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\CampaignController::suppress
 * @see app/Http/Controllers/CampaignController.php:80
 * @route '/suppression'
 */
        suppressForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: suppress.url(options),
            method: 'post',
        })
    
    suppress.form = suppressForm
/**
* @see \App\Http\Controllers\PlannerController::planItem
 * @see app/Http/Controllers/PlannerController.php:14
 * @route '/planner'
 */
export const planItem = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: planItem.url(options),
    method: 'post',
})

planItem.definition = {
    methods: ["post"],
    url: '/planner',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\PlannerController::planItem
 * @see app/Http/Controllers/PlannerController.php:14
 * @route '/planner'
 */
planItem.url = (options?: RouteQueryOptions) => {
    return planItem.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\PlannerController::planItem
 * @see app/Http/Controllers/PlannerController.php:14
 * @route '/planner'
 */
planItem.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: planItem.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\PlannerController::planItem
 * @see app/Http/Controllers/PlannerController.php:14
 * @route '/planner'
 */
    const planItemForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: planItem.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\PlannerController::planItem
 * @see app/Http/Controllers/PlannerController.php:14
 * @route '/planner'
 */
        planItemForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: planItem.url(options),
            method: 'post',
        })
    
    planItem.form = planItemForm
/**
* @see \App\Http\Controllers\PlannerController::removeItem
 * @see app/Http/Controllers/PlannerController.php:38
 * @route '/planner/{id}'
 */
export const removeItem = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: removeItem.url(args, options),
    method: 'delete',
})

removeItem.definition = {
    methods: ["delete"],
    url: '/planner/{id}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\PlannerController::removeItem
 * @see app/Http/Controllers/PlannerController.php:38
 * @route '/planner/{id}'
 */
removeItem.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { id: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    id: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        id: args.id,
                }

    return removeItem.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\PlannerController::removeItem
 * @see app/Http/Controllers/PlannerController.php:38
 * @route '/planner/{id}'
 */
removeItem.delete = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: removeItem.url(args, options),
    method: 'delete',
})

    /**
* @see \App\Http\Controllers\PlannerController::removeItem
 * @see app/Http/Controllers/PlannerController.php:38
 * @route '/planner/{id}'
 */
    const removeItemForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: removeItem.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'DELETE',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\PlannerController::removeItem
 * @see app/Http/Controllers/PlannerController.php:38
 * @route '/planner/{id}'
 */
        removeItemForm.delete = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: removeItem.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'DELETE',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    removeItem.form = removeItemForm
/**
* @see \App\Http\Controllers\PlannerController::calendarFile
 * @see app/Http/Controllers/PlannerController.php:56
 * @route '/planner/{id}'
 */
export const calendarFile = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: calendarFile.url(args, options),
    method: 'get',
})

calendarFile.definition = {
    methods: ["get","head"],
    url: '/planner/{id}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\PlannerController::calendarFile
 * @see app/Http/Controllers/PlannerController.php:56
 * @route '/planner/{id}'
 */
calendarFile.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { id: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    id: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        id: args.id,
                }

    return calendarFile.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\PlannerController::calendarFile
 * @see app/Http/Controllers/PlannerController.php:56
 * @route '/planner/{id}'
 */
calendarFile.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: calendarFile.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\PlannerController::calendarFile
 * @see app/Http/Controllers/PlannerController.php:56
 * @route '/planner/{id}'
 */
calendarFile.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: calendarFile.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\PlannerController::calendarFile
 * @see app/Http/Controllers/PlannerController.php:56
 * @route '/planner/{id}'
 */
    const calendarFileForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: calendarFile.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\PlannerController::calendarFile
 * @see app/Http/Controllers/PlannerController.php:56
 * @route '/planner/{id}'
 */
        calendarFileForm.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: calendarFile.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\PlannerController::calendarFile
 * @see app/Http/Controllers/PlannerController.php:56
 * @route '/planner/{id}'
 */
        calendarFileForm.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: calendarFile.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    calendarFile.form = calendarFileForm
/**
* @see \App\Http\Controllers\AgentController::addAgent
 * @see app/Http/Controllers/AgentController.php:12
 * @route '/agents'
 */
export const addAgent = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: addAgent.url(options),
    method: 'post',
})

addAgent.definition = {
    methods: ["post"],
    url: '/agents',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\AgentController::addAgent
 * @see app/Http/Controllers/AgentController.php:12
 * @route '/agents'
 */
addAgent.url = (options?: RouteQueryOptions) => {
    return addAgent.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AgentController::addAgent
 * @see app/Http/Controllers/AgentController.php:12
 * @route '/agents'
 */
addAgent.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: addAgent.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\AgentController::addAgent
 * @see app/Http/Controllers/AgentController.php:12
 * @route '/agents'
 */
    const addAgentForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: addAgent.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\AgentController::addAgent
 * @see app/Http/Controllers/AgentController.php:12
 * @route '/agents'
 */
        addAgentForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: addAgent.url(options),
            method: 'post',
        })
    
    addAgent.form = addAgentForm
/**
* @see \App\Http\Controllers\AgentController::manageAgent
 * @see app/Http/Controllers/AgentController.php:21
 * @route '/agents/{id}'
 */
export const manageAgent = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: manageAgent.url(args, options),
    method: 'patch',
})

manageAgent.definition = {
    methods: ["patch"],
    url: '/agents/{id}',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\AgentController::manageAgent
 * @see app/Http/Controllers/AgentController.php:21
 * @route '/agents/{id}'
 */
manageAgent.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { id: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    id: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        id: args.id,
                }

    return manageAgent.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\AgentController::manageAgent
 * @see app/Http/Controllers/AgentController.php:21
 * @route '/agents/{id}'
 */
manageAgent.patch = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: manageAgent.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\AgentController::manageAgent
 * @see app/Http/Controllers/AgentController.php:21
 * @route '/agents/{id}'
 */
    const manageAgentForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: manageAgent.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PATCH',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\AgentController::manageAgent
 * @see app/Http/Controllers/AgentController.php:21
 * @route '/agents/{id}'
 */
        manageAgentForm.patch = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: manageAgent.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    manageAgent.form = manageAgentForm
/**
* @see \App\Http\Controllers\AssistantController::configureAi
 * @see app/Http/Controllers/AssistantController.php:14
 * @route '/assistant'
 */
export const configureAi = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: configureAi.url(options),
    method: 'post',
})

configureAi.definition = {
    methods: ["post"],
    url: '/assistant',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\AssistantController::configureAi
 * @see app/Http/Controllers/AssistantController.php:14
 * @route '/assistant'
 */
configureAi.url = (options?: RouteQueryOptions) => {
    return configureAi.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AssistantController::configureAi
 * @see app/Http/Controllers/AssistantController.php:14
 * @route '/assistant'
 */
configureAi.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: configureAi.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\AssistantController::configureAi
 * @see app/Http/Controllers/AssistantController.php:14
 * @route '/assistant'
 */
    const configureAiForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: configureAi.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\AssistantController::configureAi
 * @see app/Http/Controllers/AssistantController.php:14
 * @route '/assistant'
 */
        configureAiForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: configureAi.url(options),
            method: 'post',
        })
    
    configureAi.form = configureAiForm
/**
* @see \App\Http\Controllers\AssistantController::askAi
 * @see app/Http/Controllers/AssistantController.php:28
 * @route '/assistant/ask'
 */
export const askAi = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: askAi.url(options),
    method: 'post',
})

askAi.definition = {
    methods: ["post"],
    url: '/assistant/ask',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\AssistantController::askAi
 * @see app/Http/Controllers/AssistantController.php:28
 * @route '/assistant/ask'
 */
askAi.url = (options?: RouteQueryOptions) => {
    return askAi.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AssistantController::askAi
 * @see app/Http/Controllers/AssistantController.php:28
 * @route '/assistant/ask'
 */
askAi.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: askAi.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\AssistantController::askAi
 * @see app/Http/Controllers/AssistantController.php:28
 * @route '/assistant/ask'
 */
    const askAiForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: askAi.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\AssistantController::askAi
 * @see app/Http/Controllers/AssistantController.php:28
 * @route '/assistant/ask'
 */
        askAiForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: askAi.url(options),
            method: 'post',
        })
    
    askAi.form = askAiForm
/**
* @see \App\Http\Controllers\WorkflowController::saveFlow
 * @see app/Http/Controllers/WorkflowController.php:12
 * @route '/workflows'
 */
export const saveFlow = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: saveFlow.url(options),
    method: 'post',
})

saveFlow.definition = {
    methods: ["post"],
    url: '/workflows',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\WorkflowController::saveFlow
 * @see app/Http/Controllers/WorkflowController.php:12
 * @route '/workflows'
 */
saveFlow.url = (options?: RouteQueryOptions) => {
    return saveFlow.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\WorkflowController::saveFlow
 * @see app/Http/Controllers/WorkflowController.php:12
 * @route '/workflows'
 */
saveFlow.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: saveFlow.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\WorkflowController::saveFlow
 * @see app/Http/Controllers/WorkflowController.php:12
 * @route '/workflows'
 */
    const saveFlowForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: saveFlow.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\WorkflowController::saveFlow
 * @see app/Http/Controllers/WorkflowController.php:12
 * @route '/workflows'
 */
        saveFlowForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: saveFlow.url(options),
            method: 'post',
        })
    
    saveFlow.form = saveFlowForm
/**
* @see \App\Http\Controllers\WorkflowController::runFlow
 * @see app/Http/Controllers/WorkflowController.php:36
 * @route '/workflows/{id}'
 */
export const runFlow = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: runFlow.url(args, options),
    method: 'post',
})

runFlow.definition = {
    methods: ["post"],
    url: '/workflows/{id}',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\WorkflowController::runFlow
 * @see app/Http/Controllers/WorkflowController.php:36
 * @route '/workflows/{id}'
 */
runFlow.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { id: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    id: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        id: args.id,
                }

    return runFlow.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\WorkflowController::runFlow
 * @see app/Http/Controllers/WorkflowController.php:36
 * @route '/workflows/{id}'
 */
runFlow.post = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: runFlow.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\WorkflowController::runFlow
 * @see app/Http/Controllers/WorkflowController.php:36
 * @route '/workflows/{id}'
 */
    const runFlowForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: runFlow.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\WorkflowController::runFlow
 * @see app/Http/Controllers/WorkflowController.php:36
 * @route '/workflows/{id}'
 */
        runFlowForm.post = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: runFlow.url(args, options),
            method: 'post',
        })
    
    runFlow.form = runFlowForm
/**
* @see \App\Http\Controllers\WorkflowController::decide
 * @see app/Http/Controllers/WorkflowController.php:62
 * @route '/approvals/{id}'
 */
export const decide = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: decide.url(args, options),
    method: 'post',
})

decide.definition = {
    methods: ["post"],
    url: '/approvals/{id}',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\WorkflowController::decide
 * @see app/Http/Controllers/WorkflowController.php:62
 * @route '/approvals/{id}'
 */
decide.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { id: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    id: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        id: args.id,
                }

    return decide.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\WorkflowController::decide
 * @see app/Http/Controllers/WorkflowController.php:62
 * @route '/approvals/{id}'
 */
decide.post = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: decide.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\WorkflowController::decide
 * @see app/Http/Controllers/WorkflowController.php:62
 * @route '/approvals/{id}'
 */
    const decideForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: decide.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\WorkflowController::decide
 * @see app/Http/Controllers/WorkflowController.php:62
 * @route '/approvals/{id}'
 */
        decideForm.post = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: decide.url(args, options),
            method: 'post',
        })
    
    decide.form = decideForm
/**
* @see \App\Http\Controllers\AccountController::mailbox
 * @see app/Http/Controllers/AccountController.php:13
 * @route '/accounts'
 */
export const mailbox = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: mailbox.url(options),
    method: 'post',
})

mailbox.definition = {
    methods: ["post"],
    url: '/accounts',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\AccountController::mailbox
 * @see app/Http/Controllers/AccountController.php:13
 * @route '/accounts'
 */
mailbox.url = (options?: RouteQueryOptions) => {
    return mailbox.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AccountController::mailbox
 * @see app/Http/Controllers/AccountController.php:13
 * @route '/accounts'
 */
mailbox.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: mailbox.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\AccountController::mailbox
 * @see app/Http/Controllers/AccountController.php:13
 * @route '/accounts'
 */
    const mailboxForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: mailbox.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\AccountController::mailbox
 * @see app/Http/Controllers/AccountController.php:13
 * @route '/accounts'
 */
        mailboxForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: mailbox.url(options),
            method: 'post',
        })
    
    mailbox.form = mailboxForm
/**
* @see \App\Http\Controllers\AccountController::probe
 * @see app/Http/Controllers/AccountController.php:44
 * @route '/accounts/{id}/test'
 */
export const probe = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: probe.url(args, options),
    method: 'post',
})

probe.definition = {
    methods: ["post"],
    url: '/accounts/{id}/test',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\AccountController::probe
 * @see app/Http/Controllers/AccountController.php:44
 * @route '/accounts/{id}/test'
 */
probe.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { id: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    id: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        id: args.id,
                }

    return probe.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\AccountController::probe
 * @see app/Http/Controllers/AccountController.php:44
 * @route '/accounts/{id}/test'
 */
probe.post = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: probe.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\AccountController::probe
 * @see app/Http/Controllers/AccountController.php:44
 * @route '/accounts/{id}/test'
 */
    const probeForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: probe.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\AccountController::probe
 * @see app/Http/Controllers/AccountController.php:44
 * @route '/accounts/{id}/test'
 */
        probeForm.post = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: probe.url(args, options),
            method: 'post',
        })
    
    probe.form = probeForm
/**
* @see \App\Http\Controllers\OutboxController::compose
 * @see app/Http/Controllers/OutboxController.php:20
 * @route '/outbox'
 */
export const compose = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: compose.url(options),
    method: 'post',
})

compose.definition = {
    methods: ["post"],
    url: '/outbox',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\OutboxController::compose
 * @see app/Http/Controllers/OutboxController.php:20
 * @route '/outbox'
 */
compose.url = (options?: RouteQueryOptions) => {
    return compose.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\OutboxController::compose
 * @see app/Http/Controllers/OutboxController.php:20
 * @route '/outbox'
 */
compose.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: compose.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\OutboxController::compose
 * @see app/Http/Controllers/OutboxController.php:20
 * @route '/outbox'
 */
    const composeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: compose.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\OutboxController::compose
 * @see app/Http/Controllers/OutboxController.php:20
 * @route '/outbox'
 */
        composeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: compose.url(options),
            method: 'post',
        })
    
    compose.form = composeForm
/**
* @see \App\Http\Controllers\OutboxController::transition
 * @see app/Http/Controllers/OutboxController.php:68
 * @route '/outbox/{id}'
 */
export const transition = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: transition.url(args, options),
    method: 'patch',
})

transition.definition = {
    methods: ["patch"],
    url: '/outbox/{id}',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\OutboxController::transition
 * @see app/Http/Controllers/OutboxController.php:68
 * @route '/outbox/{id}'
 */
transition.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { id: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    id: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        id: args.id,
                }

    return transition.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\OutboxController::transition
 * @see app/Http/Controllers/OutboxController.php:68
 * @route '/outbox/{id}'
 */
transition.patch = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: transition.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\OutboxController::transition
 * @see app/Http/Controllers/OutboxController.php:68
 * @route '/outbox/{id}'
 */
    const transitionForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: transition.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PATCH',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\OutboxController::transition
 * @see app/Http/Controllers/OutboxController.php:68
 * @route '/outbox/{id}'
 */
        transitionForm.patch = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: transition.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    transition.form = transitionForm
/**
* @see \App\Http\Controllers\OutboxController::attachment
 * @see app/Http/Controllers/OutboxController.php:86
 * @route '/outbox/{id}/files/{index}'
 */
export const attachment = (args: { id: string | number, index: string | number } | [id: string | number, index: string | number ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: attachment.url(args, options),
    method: 'get',
})

attachment.definition = {
    methods: ["get","head"],
    url: '/outbox/{id}/files/{index}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\OutboxController::attachment
 * @see app/Http/Controllers/OutboxController.php:86
 * @route '/outbox/{id}/files/{index}'
 */
attachment.url = (args: { id: string | number, index: string | number } | [id: string | number, index: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    id: args[0],
                    index: args[1],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        id: args.id,
                                index: args.index,
                }

    return attachment.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace('{index}', parsedArgs.index.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\OutboxController::attachment
 * @see app/Http/Controllers/OutboxController.php:86
 * @route '/outbox/{id}/files/{index}'
 */
attachment.get = (args: { id: string | number, index: string | number } | [id: string | number, index: string | number ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: attachment.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\OutboxController::attachment
 * @see app/Http/Controllers/OutboxController.php:86
 * @route '/outbox/{id}/files/{index}'
 */
attachment.head = (args: { id: string | number, index: string | number } | [id: string | number, index: string | number ], options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: attachment.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\OutboxController::attachment
 * @see app/Http/Controllers/OutboxController.php:86
 * @route '/outbox/{id}/files/{index}'
 */
    const attachmentForm = (args: { id: string | number, index: string | number } | [id: string | number, index: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: attachment.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\OutboxController::attachment
 * @see app/Http/Controllers/OutboxController.php:86
 * @route '/outbox/{id}/files/{index}'
 */
        attachmentForm.get = (args: { id: string | number, index: string | number } | [id: string | number, index: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: attachment.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\OutboxController::attachment
 * @see app/Http/Controllers/OutboxController.php:86
 * @route '/outbox/{id}/files/{index}'
 */
        attachmentForm.head = (args: { id: string | number, index: string | number } | [id: string | number, index: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: attachment.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    attachment.form = attachmentForm